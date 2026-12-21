/**
 * Validation for the /api/plan-itinerary request body.
 *
 * Client-supplied places are pasted into the LLM prompt as a pipe-separated
 * catalog, so every field is cleaned here first: newlines and `|` are removed
 * (they would break the catalog format or let a field inject extra prompt
 * lines), lengths are capped, entries without an id are skipped and duplicate
 * ids are dropped. Kept free of Express / Gemini imports so it can be
 * unit-tested directly.
 */

export type PlanLang = 'tr' | 'en' | 'ku';

export interface PlaceCandidate {
  id: string;
  name: string;
  category: string;
  zone: string;
  popularFor?: string;
}

export interface PlanRequest {
  days: number;
  lang: PlanLang;
  interests: string[];
  includeRegional: boolean;
  places: PlaceCandidate[];
}

export const MAX_DAYS = 3;
// Must stay above the size of the bundled catalog (src/data/places.ts), which the
// planner UI sends in full: places past this cap are silently dropped, and the
// regional sites sit at the end of that list. tests/planRequest.test.ts guards this.
export const MAX_PLACES = 150;
export const MAX_INTERESTS = 8;
export const DEFAULT_INTERESTS = ['historic', 'food', 'cafe'];

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

/** Collapses whitespace, strips catalog separators and caps the length. */
export function cleanField(value: unknown, maxLen: number): string {
  return String(value ?? '')
    .replace(/[\r\n\t|]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function parsePlaces(raw: unknown): PlaceCandidate[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const places: PlaceCandidate[] = [];
  for (const item of raw) {
    if (places.length >= MAX_PLACES) break;
    if (!item || typeof item !== 'object') continue;
    const p = item as Record<string, unknown>;
    const id = String(p.id ?? '').trim();
    if (!ID_RE.test(id) || seen.has(id)) continue;
    seen.add(id);
    const popularFor = cleanField(p.popularFor, 120);
    places.push({
      id,
      name: cleanField(p.name, 80) || id,
      category: cleanField(p.category, 20) || 'other',
      zone: cleanField(p.zone, 30) || 'unknown',
      ...(popularFor ? { popularFor } : {}),
    });
  }
  return places;
}

function parseInterests(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_INTERESTS];
  const unique = [...new Set(raw.map((v) => cleanField(v, 30).toLowerCase()).filter(Boolean))];
  return unique.length ? unique.slice(0, MAX_INTERESTS) : [...DEFAULT_INTERESTS];
}

/** Normalizes an untrusted request body into a safe PlanRequest. */
export function parsePlanRequest(body: unknown): PlanRequest {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const lang: PlanLang = b.lang === 'en' || b.lang === 'ku' ? b.lang : 'tr';
  return {
    days: Math.min(Math.max(Math.round(Number(b.days)) || 1, 1), MAX_DAYS),
    lang,
    interests: parseInterests(b.interests),
    includeRegional: b.includeRegional === true,
    places: parsePlaces(b.availablePlaces),
  };
}

/** One catalog line per place, in the format the planner prompt expects. */
export function catalogLine(p: PlaceCandidate): string {
  return `${p.id} | ${p.name} | cat:${p.category} | zone:${p.zone}${p.popularFor ? ` | note:${p.popularFor}` : ''}`;
}
