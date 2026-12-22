import type { APIContext } from "astro";
import { ActionError, getActionContext } from "astro:actions";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { env } from "./cloudflare-workers.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { handle } from "@astrojs/cloudflare/handler";
import { server } from "../../src/actions/index.ts";
import { ClassifiedFailure, failureKind } from "../../src/core/db/failure.ts";
import { editForm } from "../../src/core/edit/card.ts";
import { submitEdit, type SubmitEditOutcome } from "../../src/core/edit/submit.ts";
import { servedLocality, type ServedLocality } from "../../src/core/locality/served.ts";
import { resolveManagementLink } from "../../src/core/management-link/link.ts";
import { registrationCatalogue } from "../../src/core/registration/catalogue.ts";
import {
  submitRegistration,
  type SubmitRegistrationOutcome,
} from "../../src/core/registration/submit.ts";
import { EDIT_ROUTE } from "../../src/lib/edit.ts";
import { REGISTRATION_ROUTE } from "../../src/lib/registration.ts";
import { onRequest } from "../../src/middleware.ts";
import EditPage from "../../src/pages/[state]/[municipality]/editar/[token].astro";
import RegistrationPage from "../../src/pages/[state]/[municipality]/registro.astro";
import worker from "../../src/worker.ts";

vi.mock("@astrojs/cloudflare/handler", () => ({ handle: vi.fn() }));
vi.mock("../../src/lib/quota/counter.ts", () => ({ QuotaCounter: class {} }));
vi.mock("../../src/core/db/client.ts", () => ({
  withDb: (_env: unknown, _binding: unknown, _ctx: unknown, run: () => unknown) => run(),
}));
vi.mock("../../src/core/locality/served.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../src/core/locality/served.ts")>()),
  servedLocality: vi.fn(),
}));
vi.mock("../../src/core/registration/submit.ts", () => ({ submitRegistration: vi.fn() }));
vi.mock("../../src/core/edit/submit.ts", () => ({ submitEdit: vi.fn() }));
vi.mock("../../src/core/edit/card.ts", () => ({ editForm: vi.fn() }));
vi.mock("../../src/core/registration/catalogue.ts", () => ({ registrationCatalogue: vi.fn() }));
vi.mock("../../src/core/settings/settings.ts", () => ({ isTurnstileEnabled: async () => false }));
vi.mock("../../src/core/management-link/link.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../src/core/management-link/link.ts")>()),
  resolveManagementLink: vi.fn(),
}));

const locality: ServedLocality = {
  code: "99001",
  name: "Fictitious Municipality",
  slug: "fictitious-town",
  state: { code: "99", name: "Fictitious State", slug: "fictitious-state" },
  timeZone: "America/Mexico_City",
  contactWhatsapp: "7719997000",
  othersActive: false,
  seat: null,
};
const localityName = "fictitious-state/fictitious-town";
const privateToken = "emr83-private-link";
const path = `https://example.test/${localityName}`;

function submitted() {
  const fields = {
    name: "Private Shop EMR83",
    category: "private-choice-emr83",
    whatsapp: "7719997411",
    postalCode: "44123",
    zone: "private-zone-emr83",
    zoneOther: "Private Neighborhood EMR83",
    whatYouOffer: "Private Services EMR83",
    homeDelivery: "private-delivery-emr83",
    landline: "7719997412",
    address: "Private Street EMR83",
    openingHours: "Private Hours EMR83",
    facebookUrl: "https://facebook.com/private-social-emr83",
    removePhoto: "private-photo-choice-emr83",
    noticeVersion: "private-version-emr83",
    consent: "private-consent-emr83",
    website: "https://private-trap-emr83.test",
    "cf-turnstile-response": "private-challenge-emr83",
    businessId: "private-business-emr83",
  };
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  form.set("photo", new File(["private-photo-content-emr83"], "private-photo-emr83.jpg"));
  return { form, fields };
}

function context(routePattern: string, request: Request, local?: ServedLocality): APIContext {
  return {
    request,
    url: new URL(request.url),
    params: { state: locality.state.slug, municipality: locality.slug, token: privateToken },
    routePattern,
    props: {},
    locals: local === undefined ? {} : { locality: local },
  } as unknown as APIContext;
}

function submissionContext(routePattern: string, form: FormData) {
  const destination =
    routePattern === EDIT_ROUTE
      ? `editar/${privateToken}?_action=edit`
      : "registro?_action=register";
  return context(
    routePattern,
    new Request(`${path}/${destination}`, {
      method: "POST",
      body: form,
      headers: { "CF-Connecting-IP": "192.0.2.83", "User-Agent": "private-agent-emr83" },
    }),
    locality,
  );
}

const write = vi.fn<AnalyticsEngineDataset["writeDataPoint"]>();
const points = () => write.mock.calls.map(([point]) => point);
const diagnostic = "event log: could not write a point";

beforeEach(() => {
  vi.resetAllMocks();
  env.EVENT_LOG = { writeDataPoint: write };
  env.MEDIA = { put: vi.fn() } as unknown as R2Bucket;
  vi.mocked(servedLocality).mockResolvedValue(locality);
});

afterEach(() => vi.restoreAllMocks());

const sqlFailure = failureKind(
  Object.assign(new Error("private database parameters"), { code: "42P01" }),
);

const registrationCases = [
  [{ kind: "created" }, "", undefined],
  [{ kind: "resubmitted" }, "", undefined],
  [
    { kind: "invalid", errors: { name: "length", whatsapp: "duplicate" } },
    "name:length whatsapp:duplicate",
    400,
  ],
  [{ kind: "trap" }, "", 400],
  [{ kind: "turnstile", verdict: "missing" }, "missing", 403],
  [{ kind: "turnstile", verdict: "invalid" }, "invalid", 403],
  [{ kind: "turnstile", verdict: "unavailable" }, "unavailable", 403],
  [{ kind: "quota" }, "", 429],
  [{ kind: "server", failure: sqlFailure }, "PostgreSQL 42P01", 500],
] satisfies [SubmitRegistrationOutcome, string, number | undefined][];

const editCases = [
  [{ kind: "saved" }, "", undefined],
  [{ kind: "not-found" }, "", 404],
  [{ kind: "invalid", errors: { photo: "busy" } }, "photo:busy", 503],
  [{ kind: "invalid", errors: { photo: "failed" } }, "photo:failed", 502],
  [{ kind: "trap" }, "", 400],
  [{ kind: "turnstile", verdict: "invalid" }, "invalid", 403],
  [{ kind: "quota" }, "", 429],
  [{ kind: "server", failure: sqlFailure }, "PostgreSQL 42P01", 500],
] satisfies [SubmitEditOutcome, string, number | undefined][];

function expectPoint(source: string, blobs: string[]) {
  expect(points()).toEqual([{ indexes: [source], blobs, doubles: [1] }]);
}

async function actionStatus(result: Promise<unknown>): Promise<number | undefined> {
  try {
    await result;
    return undefined;
  } catch (error) {
    if (!(error instanceof ActionError)) throw error;
    return error.status;
  }
}

describe("submission points", () => {
  it.each(registrationCases)(
    "records a registration outcome %o once",
    async (outcome, detail, status) => {
      vi.mocked(submitRegistration).mockResolvedValue(outcome);
      const { form, fields } = submitted();
      const ctx = submissionContext(REGISTRATION_ROUTE, form);

      expect(await actionStatus(server.register.orThrow.call(ctx, form))).toBe(status);
      expect(submitRegistration).toHaveBeenCalledWith(form, locality, expect.anything());
      expectPoint("registration", [localityName, outcome.kind, detail, ""]);
      for (const value of Object.values(fields))
        expect(JSON.stringify(points())).not.toContain(value);
      expect(ctx.locals.unexpectedActionFailure).toBeUndefined();
    },
  );

  it.each(editCases)("records an edit outcome %o once", async (outcome, detail, status) => {
    vi.mocked(submitEdit).mockResolvedValue(outcome);
    const { form, fields } = submitted();
    const ctx = submissionContext(EDIT_ROUTE, form);

    expect(await actionStatus(server.edit.orThrow.call(ctx, form))).toBe(status);
    expect(submitEdit).toHaveBeenCalledWith(
      form,
      { locality, token: privateToken },
      expect.anything(),
    );
    expectPoint("edit", [localityName, outcome.kind, detail, ""]);
    for (const value of [
      ...Object.values(fields),
      privateToken,
      "192.0.2.83",
      "private-agent-emr83",
      "private-photo-emr83.jpg",
      "private-photo-content-emr83",
    ]) {
      expect(JSON.stringify(points())).not.toContain(value);
    }
    expect(ctx.locals.unexpectedActionFailure).toBeUndefined();
  });

  it.each([
    ["registration", "register", REGISTRATION_ROUTE, RegistrationPage],
    ["edit", "edit", EDIT_ROUTE, EditPage],
  ] as const)(
    "records a body that Astro refused before the %s handler",
    async (source, actionName, route, page) => {
      const catalogue = { categories: [], zones: [] };
      vi.mocked(registrationCatalogue).mockResolvedValue(catalogue);
      vi.mocked(resolveManagementLink).mockResolvedValue({
        businessId: "a1b2c3d4e5",
        fingerprint: "fictitious-fingerprint",
      });
      vi.mocked(editForm).mockResolvedValue({
        card: {
          name: "Fictitious Shop",
          categoryId: 1,
          whatsapp: "7719997411",
          postalCode: null,
          zoneId: null,
          zoneOther: null,
          whatYouOffer: null,
          homeDelivery: false,
          landline: null,
          address: null,
          openingHours: null,
          facebookUrl: null,
        },
        catalogue,
        waiting: null,
        photoKey: null,
      });
      const ctx = submissionContext(route, new FormData());
      const actionResult = getActionContext(ctx).serializeActionResult({
        data: undefined,
        error: new ActionError({ code: "CONTENT_TOO_LARGE" }),
      });
      const container = await AstroContainer.create();
      const locals = {
        locality,
        cfContext: {} as ExecutionContext,
        _actionPayload: { actionName, actionResult },
      };
      const response = await container.renderToResponse(page, {
        locals,
        request: ctx.request,
      });
      expect(await response.text()).toContain("Esa foto pesa más de 5 MB.");
      expectPoint(source, [localityName, "body-too-large", "", ""]);
      expect(submitRegistration).not.toHaveBeenCalled();
      expect(submitEdit).not.toHaveBeenCalled();
    },
  );

  it.each(["/health", "/_actions/[...path]"])(
    "ignores form actions reached from %s",
    async (route) => {
      const { form } = submitted();
      const ctx = submissionContext(route, form);
      expect(await actionStatus(server.register.orThrow.call(ctx, form))).toBe(404);
      expect(await actionStatus(server.edit.orThrow.call(ctx, form))).toBe(404);
      expect(points()).toEqual([]);
      expect(submitRegistration).not.toHaveBeenCalled();
      expect(submitEdit).not.toHaveBeenCalled();
    },
  );
});

describe("unexpected failures", () => {
  it("records a page throw once with its locality and source route pattern", async () => {
    const { form } = submitted();
    const ctx = submissionContext(EDIT_ROUTE, form);
    const error = new ClassifiedFailure(
      "Edit database read failed",
      Object.assign(new Error(privateToken), { code: "42P01" }),
    );
    await expect(onRequest(ctx, () => Promise.reject(error))).rejects.toBe(error);
    await expect(onRequest(ctx, () => Promise.reject(error))).rejects.toBe(error);
    expectPoint("failure", [localityName, "page", "PostgreSQL 42P01", EDIT_ROUTE]);
  });

  it("records a middleware throw before the locality is known", async () => {
    const ctx = context(REGISTRATION_ROUTE, new Request(`${path}/registro`));
    const error = new TypeError("private connection details");
    vi.mocked(servedLocality).mockRejectedValue(error);
    await expect(onRequest(ctx, () => Promise.resolve(new Response()))).rejects.toBe(error);
    expectPoint("failure", ["", "page", "TypeError", REGISTRATION_ROUTE]);
  });

  it("records an action throw and sends the error route without a second point", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(submitEdit).mockRejectedValue(new TypeError(privateToken));
    const { form } = submitted();
    const ctx = submissionContext(EDIT_ROUTE, form);
    const response = await onRequest(ctx, async () => {
      expect(await actionStatus(server.edit.orThrow.call(ctx, form))).toBe(500);
      return new Response("ordinary page", { status: 500 });
    });
    expect(response).toMatchObject({ status: 500, body: null });
    expectPoint("failure", [localityName, "action", "TypeError", EDIT_ROUTE]);
  });

  it("records a Worker failure once with no request URL or custom error name", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(handle).mockRejectedValue(
      Object.assign(new Error(privateToken), { name: privateToken }),
    );
    const ctx = submissionContext(EDIT_ROUTE, submitted().form);
    const request = ctx.request as Parameters<typeof worker.fetch>[0];
    const response = await worker.fetch(request, env as Env, {} as ExecutionContext);
    expect(response.status).toBe(500);
    expect(response.body).toBeNull();
    expect(response.headers.get("cache-control")).toBe("no-store");
    expectPoint("failure", ["", "worker", "Error", ""]);
  });
});

it.each(["missing", "throws"])(
  "keeps the form response when the dataset is %s",
  async (binding) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    if (binding === "missing") delete env.EVENT_LOG;
    else
      write.mockImplementation(() => {
        throw new Error(privateToken);
      });
    vi.mocked(submitRegistration).mockResolvedValue({ kind: "trap" });
    const { form } = submitted();
    const status = await actionStatus(
      server.register.orThrow.call(submissionContext(REGISTRATION_ROUTE, form), form),
    );
    expect(status).toBe(400);
    expect(log.mock.calls).toEqual([[diagnostic]]);
  },
);
