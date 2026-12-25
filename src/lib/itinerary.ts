/**
 * Pure helpers for validating the AI itinerary planner's JSON output.
 * Kept free of Express / Gemini imports so they can be unit-tested directly.
 */

export interface RawStop {
  day?: unknown;
  time?: unknown;
  title?: unknown;
  locationId?: unknown;
  category?: unknown;
  tip?: unknown;
}

export interface ItineraryStop {
  day: number;
  time: string;
  title: string;
  locationId: string;
  category: string;
  tip: string;
}

export interface SanitizeResult {
  stops: ItineraryStop[];
  /** Number of stops dropped because their locationId was not in the catalog. */
  droppedUnknownIds: number;
  /** Number of stops dropped because the same place was already planned for that day. */
  droppedDuplicates: number;
}

const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;

/** Normalizes "9:5"-style or invalid times to "HH:MM"; falls back to "10:00". */
export function normalizeTime(value: unknown): string {
  const match = TIME_RE.exec(String(value ?? '').trim());
  if (!match) return '10:00';
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

function catalogCategory(
  catalog: ReadonlySet<string> | ReadonlyMap<string, string>,
  id: string,
): string | undefined {
  return catalog instanceof Map ? catalog.get(id) : undefined;
}

/**
 * Validates planner stops against the place catalog.
 *
 * Stops whose locationId is not in `validIds` are dropped (instead of being
 * silently remapped to another place), days are clamped to [1, days], and the
 * result is sorted by day and time so the UI always shows a chronological plan.
 * The model sometimes repeats a place within one day; only the earliest visit
 * per (day, locationId) is kept so the plan never sends the user back twice.
 *
 * `catalog` may be a plain id set or a Map of id -> category. With a Map, each
 * stop's category is taken from the catalog entry instead of the model's reply,
 * so a stop at a museum can never come back labelled e.g. "food" or "regional".
 */
export function sanitizeStops(
  rawStops: RawStop[] | undefined,
  catalog: ReadonlySet<string> | ReadonlyMap<string, string>,
  days: number,
  maxStops = 24,
): SanitizeResult {
  const stops: ItineraryStop[] = [];
  let droppedUnknownIds = 0;

  for (const s of (rawStops || []).slice(0, maxStops)) {
    const locationId = String(s.locationId ?? '');
    if (!catalog.has(locationId)) {
      droppedUnknownIds += 1;
      continue;
    }
    stops.push({
      day: Math.min(Math.max(Math.round(Number(s.day) || 1), 1), days),
      time: normalizeTime(s.time),
      title: String(s.title || 'Diyarbakır Durağı').slice(0, 120),
      locationId,
      category: (catalogCategory(catalog, locationId) || String(s.category || 'historic')).slice(0, 20),
      tip: String(s.tip || '').slice(0, 240),
    });
  }

  stops.sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));

  const seen = new Set<string>();
  const unique = stops.filter((stop) => {
    const key = `${stop.day}:${stop.locationId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { stops: unique, droppedUnknownIds, droppedDuplicates: stops.length - unique.length };
}
