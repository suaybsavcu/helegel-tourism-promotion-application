/**
 * Parses and validates the raw text returned by the AI itinerary planner.
 *
 * The model is asked for JSON matching a schema, but the reply is still untrusted:
 * it can be empty, malformed, a JSON value of the wrong shape (`null`, an array, a
 * string), or contain stop entries that are not objects. Every failure maps to a
 * 502 with a stable `code` the UI can branch on, instead of throwing a TypeError
 * that would surface as a generic 500.
 */
import { middayOutdoorStops } from './heatCheck.ts';
import { sanitizeStops, type ItineraryStop, type RawStop } from './itinerary.ts';

export type PlannerResponseErrorCode = 'EMPTY_RESPONSE' | 'MALFORMED_RESPONSE' | 'NO_STOPS';

export type PlannerResponseResult =
  | {
      ok: true;
      title: string;
      stops: ItineraryStop[];
      droppedUnknownIds: number;
      droppedDuplicates: number;
      droppedInvalidStops: number;
      /** Kept stops at open-air places scheduled 12:00-15:30, against the prompt's heat rule. */
      middayOutdoorStops: number;
    }
  | { ok: false; status: 502; code: PlannerResponseErrorCode; error: string };

export const DEFAULT_PLAN_TITLE = 'Diyarbakır Gezi Planı';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parsePlannerResponse(
  rawText: string | undefined | null,
  catalog: ReadonlySet<string> | ReadonlyMap<string, string>,
  days: number,
): PlannerResponseResult {
  const text = (rawText ?? '').trim();
  if (!text) {
    return { ok: false, status: 502, code: 'EMPTY_RESPONSE', error: 'Empty response from AI planner.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 502, code: 'MALFORMED_RESPONSE', error: 'AI planner returned malformed JSON.' };
  }
  if (!isPlainObject(parsed) || !Array.isArray(parsed.stops)) {
    return {
      ok: false,
      status: 502,
      code: 'MALFORMED_RESPONSE',
      error: 'AI planner response did not match the itinerary schema.',
    };
  }

  const objectStops = parsed.stops.filter(isPlainObject) as RawStop[];
  const droppedInvalidStops = parsed.stops.length - objectStops.length;
  const { stops, droppedUnknownIds, droppedDuplicates } = sanitizeStops(objectStops, catalog, days);
  if (stops.length === 0) {
    return { ok: false, status: 502, code: 'NO_STOPS', error: 'Planner returned no itinerary stops.' };
  }

  const rawTitle = typeof parsed.title === 'string' ? parsed.title.trim() : '';
  return {
    ok: true,
    title: (rawTitle || DEFAULT_PLAN_TITLE).slice(0, 120),
    stops,
    droppedUnknownIds,
    droppedDuplicates,
    droppedInvalidStops,
    middayOutdoorStops: middayOutdoorStops(stops).length,
  };
}
