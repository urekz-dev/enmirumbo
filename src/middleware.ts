// Astro middleware, in this order:
// 1. Every request to /admin and below, and every admin action, passes the
//    Cloudflare Access check (ADR 0010, src/lib/access/).
// 2. Every page under /{estado}/{municipio}/ gets its active locality in
//    `locals.locality`, or a 404 (ADR 0007, src/lib/locality.ts). It reads
//    through the cached HYPERDRIVE: one small query per request, which
//    Hyperdrive answers from its cache for 60 seconds.
import { defineMiddleware, sequence } from "astro:middleware";
import { env, waitUntil } from "cloudflare:workers";
import { withDb } from "./core/db/client.ts";
import { servedLocality } from "./core/locality/served.ts";
import { gateAdminRequest } from "./lib/access/admin-gate.ts";
import { readAccessConfig, remoteAccessKeys } from "./lib/access/verify.ts";
import { gateLocalityRequest, type FindLocality } from "./lib/locality.ts";
import { hiddenTaskRequest } from "./lib/manual-tasks.ts";

const findLocality: FindLocality = (stateSlug, municipalitySlug) =>
  withDb(env, "HYPERDRIVE", { waitUntil }, (db) => servedLocality(db, stateSlug, municipalitySlug));

const gateRequest = sequence(
  defineMiddleware((context, next) =>
    gateAdminRequest(context, next, { config: readAccessConfig(env), keys: remoteAccessKeys }),
  ),
  defineMiddleware(
    (context, next) =>
      hiddenTaskRequest(env.ENVIRONMENT, context.url, context.routePattern) ?? next(),
  ),
  defineMiddleware((context, next) => gateLocalityRequest(context, next, findLocality)),
  defineMiddleware(async (context, next) => {
    const response = await next();
    if (!context.locals.unexpectedActionFailure) return response;

    // Only a bodiless 500 invokes Astro's error route. Handled forms keep
    // their own responses, including the registration's 500, 502 and 503.
    await response.body?.cancel();
    return new Response(null, { status: 500 });
  }),
);

export const onRequest = defineMiddleware((context, next) => {
  // Astro 7 renders 500.astro with the original URL and locals, and supplies
  // the error as a prop. The error render can run even if a gate itself threw.
  if (context.routePattern === "/500" && Object.hasOwn(context.props, "error")) return next();

  return gateRequest(context, next);
});
