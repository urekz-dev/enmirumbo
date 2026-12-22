import { ActionError, defineAction, type ActionAPIContext } from "astro:actions";
import { env } from "cloudflare:workers";
import { failureKind } from "../core/db/failure.ts";
import { recordFailure } from "./event-log.ts";

/** Mark unexpected failures before Astro turns them into action results. */
export function defineFormAction<Output>({
  accept,
  handler,
}: {
  accept: "form";
  handler: (form: FormData, context: ActionAPIContext) => Promise<Output>;
}) {
  return defineAction({
    accept,
    async handler(form, context) {
      try {
        return await handler(form, context);
      } catch (error) {
        if (error instanceof ActionError) throw error;
        const kind = failureKind(error);
        console.error(`action: the request failed (${kind})`);
        context.locals.unexpectedActionFailure = true;
        recordFailure(env, context.request, "action", kind, context);
        throw new ActionError({ code: "INTERNAL_SERVER_ERROR" });
      }
    },
  });
}
