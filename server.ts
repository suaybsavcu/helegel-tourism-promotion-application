import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PlaceCandidate {
  id: string;
  name: string;
  category: string;
  zone: string;
  popularFor?: string;
}

interface PlanRequestBody {
  days?: number;
  interests?: string[];
  lang?: 'tr' | 'en' | 'ku';
  includeRegional?: boolean;
  availablePlaces?: PlaceCandidate[];
}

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

  app.post('/api/plan-itinerary', async (req: Request, res: Response) => {
    try {
      const body = (req.body || {}) as PlanRequestBody;
      const days = Math.min(Math.max(Number(body.days) || 1, 1), 3);
      const lang = body.lang === 'en' || body.lang === 'ku' ? body.lang : 'tr';
      const interests = Array.isArray(body.interests)
        ? body.interests.map(String).slice(0, 8)
        : ['historic', 'food', 'cafe'];
      const includeRegional = Boolean(body.includeRegional);
      const places = Array.isArray(body.availablePlaces)
        ? body.availablePlaces.slice(0, 85)
        : [];

      if (places.length === 0) {
        res.status(400).json({ error: 'Available places list is required.' });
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

      const compactCatalog = places
        .map(
          (p) =>
            `${p.id} | ${p.name} | cat:${p.category} | zone:${p.zone}${p.popularFor ? ` | note:${p.popularFor}` : ''}`
        )
        .join('\n');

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

      const parsed = JSON.parse(rawText) as {
        title?: string;
        stops?: Array<{
          day: number;
          time: string;
          title: string;
          locationId: string;
          category?: string;
          tip?: string;
        }>;
      };

      const validIds = new Set(places.map((p) => p.id));
      const fallbackId = places[0].id;
      const sanitizedStops = (parsed.stops || []).slice(0, 24).map((s) => ({
        day: Math.min(Math.max(Math.round(Number(s.day) || 1), 1), days),
        time: String(s.time || '10:00').slice(0, 20),
        title: String(s.title || 'Diyarbakır Durağı').slice(0, 120),
        locationId: validIds.has(s.locationId) ? s.locationId : fallbackId,
        category: String(s.category || 'historic').slice(0, 20),
        tip: String(s.tip || '').slice(0, 240),
      }));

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
