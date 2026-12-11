// The search of the zones screen of the panel (docs/specs/admin-review.md,
// "The zones are searched on the server and listed as a table (v2)"): the
// zones whose name as shown contains every word typed, ignoring case, accents
// and punctuation, by the site's own normalization (`normalizeText`). The
// query is the first `q` only, cut to 80 characters; an empty one is no
// search. The screen's processed script narrows its rows with the same rule
// as the admin types, so this module stays pure and small enough to bundle.
import { normalizeText } from "../search/normalize.ts";

/** The longest search the screen reads. */
export const MAX_ZONE_QUERY_LENGTH = 80;

/** The search of the address: its first `q`, trimmed and cut; "" for none. */
export function zoneQuery(values: readonly string[]): string {
  return (values[0] ?? "").slice(0, MAX_ZONE_QUERY_LENGTH).trim();
}

/** The words a search requires, normalized; none for an empty one. */
export function zoneSearchWords(query: string): string[] {
  return normalizeText(query).split(" ").filter(Boolean);
}

/** Whether a zone's normalized name as shown holds every word. */
export function zoneMatches(normalizedName: string, words: readonly string[]): boolean {
  return words.every((word) => normalizedName.includes(word));
}

/** The zones of `zones` a search keeps, in their order. */
export function searchZones<Zone extends { displayName: string }>(
  zones: readonly Zone[],
  query: string,
): Zone[] {
  const words = zoneSearchWords(query);
  if (words.length === 0) return [...zones];
  return zones.filter((zone) => zoneMatches(normalizeText(zone.displayName), words));
}

/** "105 colonias, 2 ocultas" / "1 colonia". */
export function zonesCountText(total: number, hidden: number): string {
  const all = total === 1 ? "1 colonia" : `${total} colonias`;
  if (hidden === 0) return all;
  return `${all}, ${hidden === 1 ? "1 oculta" : `${hidden} ocultas`}`;
}
