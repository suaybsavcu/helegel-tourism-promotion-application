import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { apiNotFound } from './src/lib/apiNotFound.ts';
import { catalogLine, parsePlanRequest } from './src/lib/planRequest.ts';
import { classifyPlannerError } from './src/lib/plannerErrors.ts';
import { parsePlannerResponse } from './src/lib/plannerResponse.ts';
import { classifyRequestBodyError } from './src/lib/requestBodyErrors.ts';
import { FixedWindowRateLimiter, positiveIntFromEnv } from './src/lib/rateLimit.ts';
import { withTimeout } from './src/lib/timeout.ts';
import { parseTrustProxy } from './src/lib/trustProxy.ts';
import { parsePort } from './src/lib/port.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  // Invalid PORT values fail startup with a clear message instead of a silent fallback.
  const PORT = parsePort(process.env.PORT);

  // Behind a reverse proxy, set TRUST_PROXY (e.g. "1") so req.ip is the real client IP
  // and the planner rate limit is applied per visitor, not to the proxy as a whole.
  app.set('trust proxy', parseTrustProxy(process.env.TRUST_PROXY));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'helegel-api' });
  });

  // Each planner call spends Gemini quota: cap requests per client IP.
  const plannerLimiter = new FixedWindowRateLimiter({
    limit: positiveIntFromEnv(process.env.PLANNER_RATE_LIMIT, 10),
    windowMs: positiveIntFromEnv(process.env.PLANNER_RATE_WINDOW_SECONDS, 60) * 1000,
  });

  // A hung Gemini call would otherwise keep the request open indefinitely.
  const plannerTimeoutMs = positiveIntFromEnv(process.env.PLANNER_TIMEOUT_SECONDS, 30) * 1000;

  app.post('/api/plan-itinerary', async (req: Request, res: Response) => {
    const decision = plannerLimiter.hit(req.ip ?? 'unknown');
    res.setHeader('X-RateLimit-Remaining', String(decision.remaining));
    if (!decision.allowed) {
      res.setHeader('Retry-After', String(decision.retryAfterSeconds));
      res.status(429).json({
        error: 'Too many itinerary requests. Please try again shortly.',
        code: 'RATE_LIMITED',
      });
      return;
    }
    try {
      // Untrusted input: cleaned before any of it reaches the LLM prompt.
      const { days, lang, interests, includeRegional, places } = parsePlanRequest(req.body);

      if (places.length === 0) {
        res.status(400).json({
          error: 'Available places list (with valid ids) is required.',
          code: 'NO_PLACES',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
          code: 'API_KEY_MISSING',
        });
        return;
      }

      const langLabel =
        lang === 'en'
          ? 'English'
          : lang === 'ku'
            ? 'Kurdish (Kurmanji)'
            : 'Turkish';

      const compactCatalog = places.map(catalogLine).join('\n');

      const systemInstruction = [
        `You are an expert local travel planner for Diyarbakır, Turkey (Helegel City Guide).`,
        `Write ALL titles and tips strictly in ${langLabel}.`,
        `Schedule heat-aware routes: outdoor Sur / ruins / regional sites in the morning (08:30-11:30) or late afternoon/evening (16:30-21:00); shaded basalt stone hans, museums, cafes, or air-conditioned malls during midday heat (12:00-15:30).`,
        `You MUST only pick locationId values that appear verbatim in the provided place catalog.`,
        `Produce 4 to 6 stops per day (total max 18 stops). Keep stop titles <= 90 chars and tips <= 180 chars.`,
        includeRegional
          ? `Include at least one regional day-trip highlight (category: regional such as Zerzevan Castle, Eğil, or Malabadi Bridge) neatly grouped on a dedicated half-day or full-day.`
          : `Focus strictly within Diyarbakır city center (Sur, Yenişehir, Kayapınar, Diclekent, Cadde 75, Ofis).`,
      ].join(' ');

      const prompt = `Create a ${days}-day Diyarbakır itinerary tailored to interests: [${interests.join(', ')}].\n\nPlace Catalog:\n${compactCatalog}`;

      const response = await withTimeout((abortSignal) => ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          abortSignal,
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Short catchy title for the itinerary, max 100 chars.',
              },
              stops: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    day: { type: Type.INTEGER, description: 'Day number starting at 1.' },
                    time: { type: Type.STRING, description: 'Time slot like 09:00' },
                    title: { type: Type.STRING, description: 'Stop name & brief activity.' },
                    locationId: { type: Type.STRING, description: 'Exact ID from catalog.' },
                    category: { type: Type.STRING, description: 'Place category.' },
                    tip: { type: Type.STRING, description: 'Practical shade/transport/food tip.' },
                  },
                  required: ['day', 'time', 'title', 'locationId', 'category', 'tip'],
                },
              },
            },
            required: ['title', 'stops'],
          },
        },
      }), plannerTimeoutMs);

      // Untrusted output: shape-checked and filtered against the catalog before use;
      // each stop's category comes from the catalog, not from the model.
      const catalog = new Map(places.map((p) => [p.id, p.category]));
      const result = parsePlannerResponse(response.text, catalog, days);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error, code: result.code });
        return;
      }
      if (result.droppedUnknownIds > 0 || result.droppedDuplicates > 0 || result.droppedInvalidStops > 0) {
        console.warn(
          `Planner output: dropped ${result.droppedUnknownIds} stop(s) with unknown locationId, ` +
            `${result.droppedDuplicates} repeated same-day stop(s) ` +
            `and ${result.droppedInvalidStops} non-object stop(s).`,
        );
      }
      if (result.middayOutdoorStops > 0) {
        console.warn(
          `Planner output: ${result.middayOutdoorStops} open-air stop(s) scheduled in the 12:00-15:30 heat window.`,
        );
      }

      res.json({
        title: result.title,
        days,
        lang,
        interestsSummary: interests.join(', ').slice(0, 200),
        stops: result.stops,
      });
    } catch (err: unknown) {
      // Log the raw upstream error server-side only; clients get a stable code.
      console.error('Itinerary planner failed:', err);
      const { status, code, error } = classifyPlannerError(err);
      res.status(status).json({ error, code });
    }
  });

  // Unmatched /api requests: JSON 404/405 instead of falling through to the SPA page
  // (which would answer 200 with index.html). Keep API_ROUTES in apiNotFound.ts in sync.
  app.use('/api', (req: Request, res: Response) => {
    const r = apiNotFound(req.method, req.originalUrl.split('?')[0]);
    if (r.allow) res.setHeader('Allow', r.allow.join(', '));
    res.status(r.status).json({ error: r.error, code: r.code });
  });

  // Malformed or oversized JSON bodies: answer in JSON (with a stable code) instead of
  // Express's default HTML error page, which API clients cannot parse.
  app.use('/api', (err: unknown, _req: Request, res: Response, next: NextFunction) => {
    const bodyError = classifyRequestBodyError(err);
    if (!bodyError || res.headersSent) {
      next(err);
      return;
    }
    res.status(bodyError.status).json({ error: bodyError.error, code: bodyError.code });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Helegel server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Helegel server:', err);
  process.exit(1);
});
