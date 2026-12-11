// What the results page found out before it renders (docs/specs/
// public-directory.md, "Results page with the same cards as the listing",
// "With no results, the page offers the categories as an alternative",
// "Empty query and hostile terms bounded, without error", "The search
// endpoint has a per-IP quota (v2)" and "A list can keep only the businesses
// that deliver, with `domicilio=si` (v2)"): src/pages/[state]/[municipality]/
// buscar.astro decides it, and src/components/SearchPage.astro renders it.
import type { ListingFilters } from "../business/listing-page.ts";
import type { ListingBusiness } from "../business/listing.ts";
import type { CatalogueEntry } from "../catalogue/root-urls.ts";

export type SearchState =
  /** Nothing searchable was typed: no query ran. */
  | { kind: "empty"; categories: readonly CatalogueEntry[] }
  /**
   * One page of results, the address of the next one, if any, the size of the
   * whole list (filter applied) and the option "Solo a domicilio".
   */
  | {
      kind: "results";
      businesses: readonly ListingBusiness[];
      next: string | null;
      total: number;
      filters: ListingFilters;
    }
  /** The query ran and found nothing. */
  | { kind: "no-results"; categories: readonly CatalogueEntry[] }
  /** The query has results, but the delivery filter leaves none: the way back is the query alone. */
  | { kind: "no-delivery"; filters: ListingFilters; clearPath: string }
  /** The address is over the search quota: no query ran. */
  | { kind: "over-quota"; categories: readonly CatalogueEntry[] };
