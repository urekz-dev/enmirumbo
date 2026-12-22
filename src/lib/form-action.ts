import { ActionError, defineAction, type ActionAPIContext } from "astro:actions";
import { failureKind } from "../core/db/failure.ts";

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
        console.error(`action: the request failed (${failureKind(error)})`);
        context.locals.unexpectedActionFailure = true;
        throw new ActionError({ code: "INTERNAL_SERVER_ERROR" });
      }
    },
  });
}
