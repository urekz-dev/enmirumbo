// Run alone. The preview uses the test database and sees these temporary
// faults through its normal bindings, without routes for injecting failures.
import type { Page, Response } from "@playwright/test";
import { sql } from "drizzle-orm";
import { NOTICE_VERSION } from "../../src/core/legal/version.ts";
import { TURNSTILE_DUMMY_TOKEN, TURNSTILE_RESPONSE_FIELD } from "../../src/core/turnstile/keys.ts";
import { withDatabase } from "./database.ts";
import { expect, test } from "./turnstile.ts";

const HOME = "/hidalgo/tizayuca";
const REGISTRATION = `${HOME}/registro`;

async function withoutTable(
  table: "site_settings" | "localities" | "users" | "businesses",
  run: () => Promise<void>,
): Promise<void> {
  const original = sql.identifier(table);
  const unavailable = sql.identifier(`emr82_unavailable_${table}`);
  await withDatabase(async (db) => {
    await db.execute(sql`ALTER TABLE ${original} RENAME TO ${unavailable}`);
    try {
      await run();
    } finally {
      await db.execute(sql`ALTER TABLE ${unavailable} RENAME TO ${original}`);
    }
  });
}

/** Only inserts for the fictional contact fail. All reads still work. */
async function refuseInsert(
  table: "users" | "businesses",
  run: () => Promise<void>,
): Promise<void> {
  const target = sql.identifier(table);
  const condition =
    table === "users" ? sql`NEW.email = 'emr82@example.test'` : sql`NEW.whatsapp = '7719994049'`;
  await withDatabase(async (db) => {
    await db.transaction(async (tx) => {
      await tx.execute(sql`
        CREATE FUNCTION emr82_refuse_insert() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN RAISE EXCEPTION 'EMR82 private failure details'; END $$
      `);
      await tx.execute(sql`
        CREATE TRIGGER emr82_refuse_insert BEFORE INSERT ON ${target}
        FOR EACH ROW WHEN (${condition}) EXECUTE FUNCTION emr82_refuse_insert()
      `);
    });
    try {
      await run();
    } finally {
      await db.transaction(async (tx) => {
        await tx.execute(sql`DROP TRIGGER emr82_refuse_insert ON ${target}`);
        await tx.execute(sql`DROP FUNCTION emr82_refuse_insert()`);
      });
    }
  });
}

async function expectErrorPage(
  page: Page,
  response: Response | null,
  { home, closed, privateText }: { home: string; closed: boolean; privateText: string },
): Promise<void> {
  expect(response?.status()).toBe(500);
  expect(response?.headers()).toMatchObject({
    "cache-control": "no-store",
    "x-robots-tag": closed ? "noindex, nofollow" : "noindex",
    "referrer-policy": closed ? "strict-origin" : "strict-origin-when-cross-origin",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "content-security-policy": expect.stringContaining("frame-ancestors 'none'"),
  });
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "Algo falló de nuestro lado" })).toBeVisible();
  await expect(
    main.getByText("No es culpa tuya. Vuelve a intentarlo en un momento."),
  ).toBeVisible();
  const link = main.getByRole("link", { name: "Ir al inicio", exact: true });
  await expect(link).toHaveAttribute("href", home);
  await expect(main.getByRole("link")).toHaveCount(1);
  expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator("script")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    closed ? "noindex, nofollow" : "noindex, follow",
  );
  expect(await page.content()).not.toContain(privateText);
}

test("a public page failure keeps its resolved locality and gives a way home", async ({ page }) => {
  await withoutTable("site_settings", async () => {
    const response = await page.goto(REGISTRATION);
    await expectErrorPage(page, response, {
      home: HOME,
      closed: false,
      privateText: "site_settings",
    });
  });
});

test("a locality middleware failure renders without a locality or a database read", async ({
  page,
  request,
}) => {
  await withoutTable("localities", async () => {
    const response = await page.goto(HOME);
    await expectErrorPage(page, response, { home: "/", closed: false, privateText: "localities" });
    expect(await (await request.get("/health")).text()).toBe("ok\n");
  });
});

test("a panel page failure keeps the panel's headers", async ({ page }) => {
  await withoutTable("users", async () => {
    const response = await page.goto("/admin?detail=emr82-panel-address");
    await expectErrorPage(page, response, {
      home: "/",
      closed: true,
      privateText: "emr82-panel-address",
    });
  });
});

test("an edit page failure keeps its headers and its locality home link", async ({ page }) => {
  await withoutTable("businesses", async () => {
    const response = await page.goto(`${HOME}/editar/emr82-example-edit-address`);
    await expectErrorPage(page, response, {
      home: HOME,
      closed: true,
      privateText: "emr82-example-edit-address",
    });
  });
});

test("an unexpected action failure renders the general error page", async ({ page }) => {
  await refuseInsert("users", async () => {
    await page.goto("/admin/usuarios");
    const form = page.locator('form[method="post"]');
    await form.getByLabel("Correo", { exact: true }).fill("emr82@example.test");
    await form.getByLabel("Nombre", { exact: true }).fill("Usuario Inventado EMR-82");
    await form.getByLabel("Rol", { exact: true }).selectOption({ index: 1 });
    const [response] = await Promise.all([
      page.waitForResponse((answer) => answer.request().method() === "POST"),
      form.getByRole("button", { name: "Agregar usuario" }).click(),
    ]);
    await expectErrorPage(page, response, {
      home: "/",
      closed: true,
      privateText: "EMR82 private failure details",
    });
    expect(await page.content()).not.toContain("emr82@example.test");
  });
});

test("a handled registration save failure keeps the form, its status and its draft", async ({
  request,
}) => {
  await refuseInsert("businesses", async () => {
    const response = await request.post(`${REGISTRATION}?_action=register`, {
      form: {
        [TURNSTILE_RESPONSE_FIELD]: TURNSTILE_DUMMY_TOKEN,
        name: "Taller Fallido de Mentiras",
        category: "talleres",
        whatsapp: "7719994049",
        postalCode: "43808",
        zone: "huicalco",
        noticeVersion: NOTICE_VERSION,
        consent: "on",
      },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(500);
    expect(response.headers()["cache-control"]).toBe("no-store");
    const html = await response.text();
    expect(html).toContain("No pudimos guardar tu registro. Vuelve a intentarlo en un momento.");
    expect(html).toContain('value="Taller Fallido de Mentiras"');
    expect(html).not.toContain("Algo falló de nuestro lado");
    expect(html).not.toContain("EMR82 private failure details");
  });
});
