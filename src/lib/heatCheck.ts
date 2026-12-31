/**
 * Checks whether the AI planner followed the heat-aware scheduling rule.
 *
 * The system prompt asks Gemini to keep open-air places out of the midday heat
 * (12:00-15:30) and use museums, hans, cafes or malls then. LLMs do not always
 * follow such rules, so this counts the stops that break it. The server logs the
 * count next to the other dropped-stop counters, which turns prompt adherence
 * into a number that can be tracked when the prompt or model changes.
 *
 * Only `park` and `regional` count as open-air: `historic` is left out because
 * the catalog uses it both for open-air sites (city walls) and for indoor
 * museums, which the prompt explicitly allows at midday.
 */
import type { ItineraryStop } from './itinerary.ts';

export const MIDDAY_START = '12:00';
export const MIDDAY_END = '15:30';
export const OUTDOOR_CATEGORIES: ReadonlySet<string> = new Set(['park', 'regional']);

/** True if an "HH:MM" time falls in [MIDDAY_START, MIDDAY_END]. */
export function isMidday(time: string): boolean {
  return time >= MIDDAY_START && time <= MIDDAY_END;
}

/** Stops at open-air places scheduled during the midday heat window. */
export function middayOutdoorStops(
  stops: readonly ItineraryStop[],
  outdoor: ReadonlySet<string> = OUTDOOR_CATEGORIES,
): ItineraryStop[] {
  return stops.filter((s) => outdoor.has(s.category) && isMidday(s.time));
}
