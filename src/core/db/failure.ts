// What a failed write may say about itself in the log: the kind of failure,
// never the data it carried. The public forms (the report, the registration)
// log a failure with this alone, so nothing a person wrote, no address and
// no card reaches the log. Pure.

const ERROR_NAMES = [
  "Error",
  "AggregateError",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AbortError",
  "TimeoutError",
  "unknown",
] as const;
type ErrorName = (typeof ERROR_NAMES)[number];
declare const sqlState: unique symbol;
type SqlState = string & { [sqlState]: true };
export type FailureKind = ErrorName | `PostgreSQL ${SqlState}`;

/** A route can rethrow a safe summary without carrying the original message or cause. */
export class ClassifiedFailure extends Error {
  readonly kind: FailureKind;

  constructor(label: string, error: unknown) {
    const kind = failureKind(error);
    super(`${label} (${kind})`);
    this.kind = kind;
  }
}

/** The kind of a failure, for the log: a SQLSTATE code or a known error name. */
export function failureKind(error: unknown): FailureKind {
  const seen = new Set<Error>();
  for (
    let cause: unknown = error;
    cause instanceof Error && !seen.has(cause);
    cause = cause.cause
  ) {
    if (cause instanceof ClassifiedFailure) return cause.kind;
    seen.add(cause);
    const code = (cause as Error & { code?: unknown }).code;
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) {
      return `PostgreSQL ${code as SqlState}`;
    }
  }
  if (!(error instanceof Error)) return "unknown";
  return ERROR_NAMES.find((name) => name === error.name) ?? "Error";
}
