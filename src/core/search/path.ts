// The address of the search results of a locality (docs/specs/
// public-directory.md, "Results page with the same cards as the listing" and
// "Directory lists show 20 cards per page, with "Ver más" to the next (v2)"):
// `/{estado}/{municipio}/buscar?q=<query>`, and `&pagina=<n>` from the second
// page on. `buscar` is a reserved segment (src/core/catalogue/root-urls.ts).
import { localityPath, type LocalityRef } from "../locality/paths.ts";

/** The path segment of the results page. */
export const SEARCH_SEGMENT = "buscar";

/** The parameter of the query, which the search box's field is named after. */
export const QUERY_PARAM = "q";

/** The parameter of a later page. */
export const PAGE_PARAM = "pagina";

/**
 * The parameter of the home-delivery filter, `domicilio=si`: it follows the
 * list's own parameter and comes before `pagina`.
 */
export const DELIVERY_PARAM = "domicilio";

/** The only value that turns the home-delivery filter on. */
export const DELIVERY_ON = "si";

/**
 * Whether the address turns the home-delivery filter on: a single `domicilio`
 * whose value is exactly `si`. Any other value, an empty one or a repeated
 * parameter is no filter, and never an error.
 */
export function homeDeliveryOn(params: URLSearchParams): boolean {
  const values = params.getAll(DELIVERY_PARAM);
  return values.length === 1 && values[0] === DELIVERY_ON;
}

/**
 * The results of `query` in `locality`, at `page`, keeping only the businesses
 * that deliver when `homeDelivery`; without a query, the page itself, which
 * the search box posts to.
 */
export function searchPath(
  locality: LocalityRef,
  query?: string,
  page = 1,
  homeDelivery = false,
): string {
  const path = localityPath(locality, SEARCH_SEGMENT);
  if (query === undefined) return path;
  const params = new URLSearchParams({ [QUERY_PARAM]: query });
  if (homeDelivery) params.set(DELIVERY_PARAM, DELIVERY_ON);
  if (page > 1) params.set(PAGE_PARAM, String(page));
  return `${path}?${params.toString()}`;
}
