// /sitemap.xml, generated from the database on every request through the
// cached HYPERDRIVE (src/core/seo/sitemap.ts), with absolute URLs from
// SITE_URL. In a deployed environment without a usable SITE_URL it is an
// empty sitemap, never a local address. Dev, stage and unknown environments
// add the global noindex header and do not announce it; production and local
// announce it in their open robots.txt (src/lib/robots.ts).
import type { APIRoute } from "astro";
import { env, waitUntil } from "cloudflare:workers";
import { withDb } from "../core/db/client.ts";
import { sitemapEntries, sitemapXml } from "../core/seo/sitemap.ts";
import { siteOrigin } from "../lib/site-url.ts";

export const GET: APIRoute = async () => {
  const origin = siteOrigin(env);
  const entries =
    origin === null ? [] : await withDb(env, "HYPERDRIVE", { waitUntil }, sitemapEntries);
  return new Response(sitemapXml(origin, entries), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
