// EMR-83. Analytics Engine assigns the UTC timestamp. The columns are
// index1 source, blob1 locality, blob2 result, blob3 detail, blob4 route
// pattern for failures and double1 = 1. The index is a fixed word under the
// 96-byte limit. Each environment writes its own dataset.
import type { FailureKind } from "../core/db/failure.ts";
import type { SubmitEditOutcome } from "../core/edit/submit.ts";
import type { LocalityRef } from "../core/locality/paths.ts";
import type { SubmitRegistrationOutcome } from "../core/registration/submit.ts";
import { encodeErrors } from "../core/registration/submission.ts";

export interface EventLogEnv {
  EVENT_LOG?: AnalyticsEngineDataset | undefined;
}

type BodyTooLarge = { kind: "body-too-large" };
type SubmissionEvent = { locality: LocalityRef } & (
  | { source: "registration"; outcome: SubmitRegistrationOutcome | BodyTooLarge }
  | { source: "edit"; outcome: SubmitEditOutcome | BodyTooLarge }
);
type FailureSource = "page" | "action" | "worker";
interface FailureContext {
  routePattern: string;
  locals: { locality?: LocalityRef | undefined };
}

// Only source-defined routes may be recorded. An unmatched or framework
// route, or an error before Astro routes the request, leaves blob4 empty.
const routes = new Set(
  Object.keys(import.meta.glob("/src/pages/**/*.{astro,ts}")).map(
    (file) =>
      file
        .slice("/src/pages".length)
        .replace(/\.(astro|ts)$/, "")
        .replace(/\/index$/, "") || "/",
  ),
);
const recordedFailures = new WeakSet<Request>();
const requestContexts = new WeakMap<Request, FailureContext>();

/** Retains the source pattern across Astro's render of the error route. */
export function rememberEventContext(request: Request, context: FailureContext): void {
  requestContexts.set(request, { routePattern: context.routePattern, locals: context.locals });
}

function localityName(locality?: LocalityRef): string {
  return locality === undefined ? "" : `${locality.state.slug}/${locality.slug}`;
}

function writePoint(
  env: EventLogEnv,
  source: SubmissionEvent["source"] | "failure",
  blobs: [string, string, string, string],
): void {
  // The platform writes in the background. A write failure has no effect
  // on the response, and the diagnostic includes no point data.
  try {
    if (env.EVENT_LOG === undefined) throw new Error("missing event log");
    env.EVENT_LOG.writeDataPoint({ indexes: [source], blobs, doubles: [1] });
  } catch {
    console.error("event log: could not write a point");
  }
}

export function recordSubmission(
  env: EventLogEnv,
  { source, locality, outcome }: SubmissionEvent,
): void {
  let detail = "";
  switch (outcome.kind) {
    case "invalid":
      detail = encodeErrors(outcome.errors);
      break;
    case "turnstile":
      detail = outcome.verdict;
      break;
    case "server":
      detail = outcome.failure;
      break;
  }
  writePoint(env, source, [localityName(locality), outcome.kind, detail, ""]);
}

export function recordFailure(
  env: EventLogEnv,
  request: Request,
  source: FailureSource,
  kind: FailureKind,
  context = requestContexts.get(request),
): void {
  if (recordedFailures.has(request)) return;
  recordedFailures.add(request);
  const route = context?.routePattern ?? "";
  writePoint(env, "failure", [
    localityName(context?.locals.locality),
    source,
    kind,
    routes.has(route) ? route : "",
  ]);
}
