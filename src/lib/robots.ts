// What search engines may index, per environment (ADR 0008, EMR-61).
// Dev, stage and unknown or missing environments stay closed: every Worker
// response carries `X-Robots-Tag: noindex` and `/robots.txt` closes the site.
// Production and local serve the open robots file. Page-specific exclusions
// still apply there, including the panel and edit mode's stricter policy.
// Static assets never reach the Worker: the build follows this same rule
// through `_headers` (src/integrations/static-headers.ts).
import { localityPath, type LocalityRef } from "../core/locality/paths.ts";

export const ROBOTS_HEADER = "X-Robots-Tag";
export const NOINDEX = "noindex";

/** Where the sitemap lives (src/pages/sitemap.xml.ts). */
export const SITEMAP_PATH = "/sitemap.xml";

/** Whether the environment must keep search engines out. Fails closed. */
export function blocksIndexing(environment: string | undefined): boolean {
  return environment !== "local" && environment !== "prod";
}

/**
 * Adds `X-Robots-Tag: noindex` to a Worker response when the environment
 * blocks indexing. A response that already carries the header keeps its own
 * value, so the admin panel's stricter `noindex, nofollow` is never weakened.
 */
export function withRobotsPolicy(response: Response, environment: string | undefined): Response {
  if (!blocksIndexing(environment) || response.headers.has(ROBOTS_HEADER)) return response;
  try {
    response.headers.set(ROBOTS_HEADER, NOINDEX);
    return response;
  } catch {
    // The headers of some responses are immutable; copy it instead.
    const copy = new Response(response.body, response);
    copy.headers.set(ROBOTS_HEADER, NOINDEX);
    return copy;
  }
}

/** The `robots.txt` of an environment that blocks indexing: the whole site is closed. */
export const CLOSED_ROBOTS_TXT = "User-agent: *\nDisallow: /\n";

/** Paths of the site root that no crawler needs: the admin panel. */
export const SITE_DISALLOW: readonly string[] = ["/admin"];

/**
 * The pages of a locality no crawler needs, as segments under
 * `/{estado}/{municipio}/` (`*` stands for any text, RFC 9309): the search
 * results, which already ask not to be indexed; the report form of every card
 * and its thank-you page; and the registration thank-you page. Never the edit
 * mode (`/editar/<token>`): announcing where the secret links live would be
 * worse than leaving it out.
 */
export const LOCALITY_DISALLOW: readonly (readonly string[])[] = [
  ["buscar"],
  ["negocio", "*", "reportar"],
  ["reportar", "gracias"],
  ["registro", "gracias"],
];

/**
 * The open `robots.txt`: every page may be crawled except the panel and, for
 * each active locality, the pages of LOCALITY_DISALLOW; and it points to the
 * sitemap, unless the environment has no base for absolute URLs (null).
 */
export function openRobotsTxt(
  localities: readonly LocalityRef[],
  sitemapUrl: string | null,
): string {
  const disallowed = [
    ...SITE_DISALLOW,
    ...localities.flatMap((locality) =>
      LOCALITY_DISALLOW.map((segments) => localityPath(locality, ...segments)),
    ),
  ];
  const rules = ["User-agent: *", ...disallowed.map((path) => `Disallow: ${path}`)].join("\n");
  return sitemapUrl === null ? `${rules}\n` : `${rules}\n\nSitemap: ${sitemapUrl}\n`;
}
