import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { sanitizeStops, type RawStop } from './src/lib/itinerary.ts';
import { catalogLine, parsePlanRequest } from './src/lib/planRequest.ts';
import { FixedWindowRateLimiter, positiveIntFromEnv } from './src/lib/rateLimit.ts';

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
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'helegel-api' });
  });

  // Each planner call spends Gemini quota: cap requests per client IP.
  const plannerLimiter = new FixedWindowRateLimiter({
    limit: positiveIntFromEnv(process.env.PLANNER_RATE_LIMIT, 10),
    windowMs: positiveIntFromEnv(process.env.PLANNER_RATE_WINDOW_SECONDS, 60) * 1000,
  });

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
        res.status(400).json({ error: 'Available places list (with valid ids) is required.' });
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

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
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
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from AI planner.' });
        return;
      }

      let parsed: { title?: string; stops?: RawStop[] };
      try {
        parsed = JSON.parse(rawText) as { title?: string; stops?: RawStop[] };
      } catch {
        res.status(502).json({ error: 'AI planner returned malformed JSON.' });
        return;
      }

      const validIds = new Set(places.map((p) => p.id));
      const { stops: sanitizedStops, droppedUnknownIds } = sanitizeStops(parsed.stops, validIds, days);
      if (droppedUnknownIds > 0) {
        console.warn(`Planner returned ${droppedUnknownIds} stop(s) with unknown locationId; dropped.`);
      }

      if (sanitizedStops.length === 0) {
        res.status(502).json({ error: 'Planner returned no itinerary stops.' });
        return;
      }

      res.json({
        title: String(parsed.title || 'Diyarbakır Gezi Planı').slice(0, 120),
        days,
        lang,
        interestsSummary: interests.join(', ').slice(0, 200),
        stops: sanitizedStops,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('API_KEY_INVALID') || message.includes('403')
            ? 403
            : 500;
      res.status(status).json({ error: message });
    }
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
