// The listing pages of a locality, `/{estado}/{municipio}/<segment>`
// (docs/specs/public-directory.md): the listing of a category, with its zone
// filter (`?colonia=<zone>`), the page of a trade and the page of a trade in a
// zone, each 20 cards a page (`?pagina=<n>`) and each able to keep only the
// businesses that deliver (`?domicilio=si`, "A list can keep only the
// businesses that deliver, with `domicilio=si` (v2)"). What the route
// src/pages/[state]/[municipality]/[segment].astro renders, decided here
// apart from Astro (ADR 0019):
//
// - Which page a segment names (`localitySegment`): first a category, then a
//   trade, then a trade and zone pair; anything else is no page.
// - Which cards it lists (only published cards of the locality, in the
//   listings' order, the filters applied), how many the whole list has, and
//   which zones it offers (only those with cards that pass the filter). A
//   zone is shown with its display name (src/core/catalogue/zone-names.ts)
//   on the cards, in the zone navigation, in the breadcrumb and in a trade
//   and zone page's texts.
// - Its breadcrumb and the category whose icon heads it ("One results
//   template serves the category, the trades, the zone and the search (v2)").
// - Whether search engines may index it, and its canonical path: a trade page
//   without published cards is not indexed, has no canonical and is never
//   linked; a list filtered by a zone or by delivery names the list without
//   any filter or page; any other page names itself, with its page number
//   after the first.
// - Where "Ver más" leads, and that a page past the last is no page.
import { eq } from "drizzle-orm";
import type { PageEntry } from "../catalogue/pages.ts";
import { localitySegment, localityZone, localityZoneNames } from "../catalogue/pages.ts";
import { tradePhrase } from "../catalogue/trade-phrases.ts";
import { withZoneName, type ZoneNames } from "../catalogue/zone-names.ts";
import type { Db } from "../db/client.ts";
import { categories, trades } from "../db/schema/index.ts";
import { localityPath } from "../locality/paths.ts";
import type { ServedLocality } from "../locality/served.ts";
import { DELIVERY_ON, DELIVERY_PARAM } from "../search/path.ts";
import { categoryTexts, tradeTexts, tradeZoneTexts } from "../seo/listing.ts";
import {
  hasListedBusinesses,
  type ListingBusiness,
  type ListingScope,
  listedBusinesses,
  listedZones,
} from "./listing.ts";

/** The query parameter of the zone filter of a category listing: `?colonia=<zone slug>`. */
export const ZONE_PARAM = "colonia";

/** The query parameter of a page after the first: `?pagina=<n>`. */
export const PAGE_PARAM = "pagina";

/** What the query of a listing asks for, already read. */
export interface ListingQuery {
  /** The page, from `parsePage`. */
  page: number;
  /** The `colonia` of a category listing, as written, or null. */
  zone: string | null;
  /** Whether `domicilio=si` keeps only the businesses that deliver (`homeDeliveryOn`). */
  homeDelivery?: boolean | undefined;
}

/** One option of the zone navigation. */
export interface ZoneOption {
  name: string;
  path: string;
  /** Whether it is the page being shown. */
  current: boolean;
}

/** The zone navigation of a listing: "Todas las colonias" and one option per zone. */
export interface ZoneNav {
  all: { path: string; current: boolean };
  zones: ZoneOption[];
}

/** One crumb of the breadcrumb; the last one, the page itself, has no path. */
export interface Crumb {
  label: string;
  path?: string | undefined;
}

/** Why a listing lists nothing, and the way out it offers. */
export type EmptyListing =
  /** A category without published cards. */
  | { kind: "category" }
  /** A category with cards, none in the zone of the filter: back to the whole listing. */
  | { kind: "category-zone"; allZonesPath: string }
  /** A trade without published cards in the locality. */
  | { kind: "trade" }
  /** A trade without cards in the zone: back to the trade's page, unless it is empty too. */
  | { kind: "trade-zone"; allZonesPath: string | null }
  /** The filters leave nothing: back to the same list without them. */
  | { kind: "filters"; clearPath: string };

/** The box of filters of a listing. */
export interface ListingFilters {
  /** The home-delivery option: where it leads, and whether it is on. */
  delivery: { on: boolean; path: string };
}

export interface ListingPage {
  kind: "category" | "trade" | "trade+zone";
  /** The only `h1`, which is also the page's title. */
  heading: string;
  description: string;
  /** Whether search engines may index it; when not, it has no canonical. */
  indexable: boolean;
  /** Its canonical path, or null when it must not be indexed. */
  canonicalPath: string | null;
  /** "Inicio" › … › the page itself. */
  breadcrumb: Crumb[];
  /** The category whose icon heads the page; null for a trade with none. */
  categorySlug: string | null;
  /** The size of the whole list, filters applied (not of the page). */
  total: number;
  /**
   * The options of the filter box, or null when the list without filters has
   * no card: then the box offers nothing to filter.
   */
  filters: ListingFilters | null;
  /** Null when no zone has published cards of the page that pass the filter. */
  zoneNav: ZoneNav | null;
  businesses: ListingBusiness[];
  /** Null when the page lists cards. */
  empty: EmptyListing | null;
  /** The next page, or null on the last. */
  nextPath: string | null;
}

/**
 * `path` with the zone filter, the home-delivery filter and the page number,
 * in that order, page 1 without one.
 */
export function listingPath(
  path: string,
  {
    zone = null,
    homeDelivery = false,
    page = 1,
  }: { zone?: string | null; homeDelivery?: boolean; page?: number },
): string {
  const query = new URLSearchParams();
  if (zone !== null) query.set(ZONE_PARAM, zone);
  if (homeDelivery) query.set(DELIVERY_PARAM, DELIVERY_ON);
  if (page > 1) query.set(PAGE_PARAM, String(page));
  const search = query.toString();
  return search === "" ? path : `${path}?${search}`;
}

/** The zone navigation, or null without options: a filter with one way out is a dead control. */
function zoneNav(
  allPath: string,
  zones: readonly { name: string; slug: string }[],
  names: ZoneNames,
  current: string | null,
  pathOf: (zone: string) => string,
): ZoneNav | null {
  if (zones.length === 0) return null;
  return {
    all: { path: allPath, current: current === null },
    zones: zones.map(({ name, slug }) => ({
      name: names.get(slug) ?? name,
      path: pathOf(slug),
      current: slug === current,
    })),
  };
}

async function categoryPage(
  db: Db,
  locality: ServedLocality,
  category: PageEntry,
  query: ListingQuery,
): Promise<ListingPage | null> {
  const homeDelivery = query.homeDelivery === true;
  const scope: ListingScope = { localityCode: locality.code, categoryId: category.id };
  const filtered: ListingScope = { ...scope, homeDelivery };
  // A zone that is not in the catalogue of the locality is ignored.
  const zone = query.zone === null ? null : await localityZone(db, locality.code, query.zone);
  const rows = await listedBusinesses(db, { ...filtered, zoneId: zone?.id ?? null }, query.page);
  if (query.page > 1 && rows.businesses.length === 0) return null;
  const path = localityPath(locality, category.slug);
  const zoneSlug = zone?.slug ?? null;
  const names = await localityZoneNames(db, locality);
  // Whether the list without filters has a card: what decides the options.
  const hasCards = rows.businesses.length > 0 || (await hasListedBusinesses(db, scope));
  let empty: EmptyListing | null = null;
  if (rows.businesses.length === 0) {
    if (homeDelivery && hasCards) empty = { kind: "filters", clearPath: path };
    else if (zone === null) empty = { kind: "category" };
    else empty = { kind: "category-zone", allZonesPath: path };
  }
  return {
    kind: "category",
    ...categoryTexts(category, locality),
    indexable: true,
    // A filtered listing names the listing without any filter, so it competes
    // neither with the trade and zone pages nor with itself.
    canonicalPath: zone === null && !homeDelivery ? listingPath(path, { page: query.page }) : path,
    breadcrumb: [{ label: "Inicio", path: localityPath(locality) }, { label: category.name }],
    categorySlug: category.slug,
    total: rows.total,
    filters: hasCards
      ? {
          delivery: {
            on: homeDelivery,
            path: listingPath(path, { zone: zoneSlug, homeDelivery: !homeDelivery }),
          },
        }
      : null,
    zoneNav: zoneNav(
      listingPath(path, { homeDelivery }),
      await listedZones(db, filtered),
      names,
      zoneSlug,
      (slug) => listingPath(path, { zone: slug, homeDelivery }),
    ),
    businesses: rows.businesses.map((business) => withZoneName(business, names)),
    empty,
    nextPath: rows.hasNext
      ? listingPath(path, { zone: zoneSlug, homeDelivery, page: query.page + 1 })
      : null,
  };
}

/**
 * The category a trade belongs to (data-model, "Each trade belongs to one
 * category (v2)"), or null when it has none.
 */
async function tradeCategory(
  db: Db,
  tradeId: number,
): Promise<{ name: string; slug: string } | null> {
  const [category] = await db
    .select({ name: categories.name, slug: categories.slug })
    .from(trades)
    .innerJoin(categories, eq(categories.id, trades.categoryId))
    .where(eq(trades.id, tradeId));
  return category ?? null;
}

async function tradePage(
  db: Db,
  locality: ServedLocality,
  trade: PageEntry,
  zone: PageEntry | null,
  query: ListingQuery,
): Promise<ListingPage | null> {
  const homeDelivery = query.homeDelivery === true;
  const scope: ListingScope = { localityCode: locality.code, tradeId: trade.id };
  const filtered: ListingScope = { ...scope, homeDelivery };
  const rows = await listedBusinesses(db, { ...filtered, zoneId: zone?.id ?? null }, query.page);
  if (query.page > 1 && rows.businesses.length === 0) return null;
  const tradePath = localityPath(locality, trade.slug);
  const path = zone === null ? tradePath : localityPath(locality, `${trade.slug}-${zone.slug}`);
  const zones = await listedZones(db, filtered);
  const names = await localityZoneNames(db, locality);
  // Whether the page without the delivery filter has a card: a page without
  // published cards is not indexed and never linked, and one the filter
  // empties is still the page.
  const hasCards =
    rows.businesses.length > 0 ||
    (homeDelivery && (await hasListedBusinesses(db, { ...scope, zoneId: zone?.id ?? null })));
  const tradeHasCards =
    hasCards || (zone !== null && (zones.length > 0 || (await hasListedBusinesses(db, scope))));
  let empty: EmptyListing | null = null;
  if (!hasCards && zone === null) empty = { kind: "trade" };
  if (!hasCards && zone !== null) {
    // "Ver todas las colonias" leads only to a trade page that lists cards.
    empty = { kind: "trade-zone", allZonesPath: tradeHasCards ? tradePath : null };
  }
  if (rows.businesses.length === 0 && hasCards) empty = { kind: "filters", clearPath: path };
  const category = await tradeCategory(db, trade.id);
  const phrase = tradePhrase(trade);
  const zoneLabel = zone === null ? null : (names.get(zone.slug) ?? zone.name);
  return {
    kind: zone === null ? "trade" : "trade+zone",
    ...(zone === null
      ? tradeTexts(trade, locality)
      : tradeZoneTexts(trade, { ...zone, name: zoneLabel ?? zone.name }, locality)),
    indexable: hasCards,
    canonicalPath: hasCards
      ? homeDelivery
        ? path
        : listingPath(path, { page: query.page })
      : null,
    breadcrumb: [
      { label: "Inicio", path: localityPath(locality) },
      ...(category ? [{ label: category.name, path: localityPath(locality, category.slug) }] : []),
      zoneLabel === null || !tradeHasCards ? { label: phrase } : { label: phrase, path: tradePath },
      ...(zoneLabel === null ? [] : [{ label: zoneLabel }]),
    ],
    categorySlug: category?.slug ?? null,
    total: rows.total,
    filters: hasCards
      ? { delivery: { on: homeDelivery, path: listingPath(path, { homeDelivery: !homeDelivery }) } }
      : null,
    // Each zone leads to its own trade and zone page, never to a query.
    zoneNav: zoneNav(
      listingPath(tradePath, { homeDelivery }),
      zones,
      names,
      zone?.slug ?? null,
      (slug) => listingPath(localityPath(locality, `${trade.slug}-${slug}`), { homeDelivery }),
    ),
    businesses: rows.businesses.map((business) => withZoneName(business, names)),
    empty,
    nextPath: rows.hasNext ? listingPath(path, { homeDelivery, page: query.page + 1 }) : null,
  };
}

/**
 * The listing page `segment` names in `locality`, or null when there is none:
 * a segment that is no category, trade or trade and zone pair, or a page past
 * the last. Page 1 always exists, and says so when it lists nothing.
 */
export async function listingPage(
  db: Db,
  locality: ServedLocality,
  segment: string,
  query: ListingQuery,
): Promise<ListingPage | null> {
  const read = await localitySegment(db, locality.code, segment);
  if (read === null) return null;
  if (read.kind === "category") return categoryPage(db, locality, read.category, query);
  return tradePage(db, locality, read.trade, read.zone, query);
}
