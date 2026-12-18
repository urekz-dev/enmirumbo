// A harmless local task through the panel, on a phone without JavaScript.
import { expect, test } from "@playwright/test";
import { siteSettings } from "../../src/core/db/schema/settings.ts";
import { withDatabase } from "./database.ts";

test.use({ javaScriptEnabled: false });

test("previews UTC, runs one task and reloads only its result", async ({ page }) => {
  await page.goto("/admin");
  await page.getByRole("link", { name: "Equipo y ajustes", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Equipo y ajustes" })
    .getByRole("link", { name: "Tareas programadas", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Equipo y ajustes");
  await expect(page.getByRole("link", { name: "Tareas programadas", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByLabel("Tarea", { exact: true }).getByRole("option")).toHaveCount(5);
  await page.getByLabel("Tarea", { exact: true }).selectOption("photo-cache-purge");
  await page.getByLabel("Zona horaria").selectOption("America/Mexico_City");
  await page.getByLabel("Fecha y hora").fill("2026-10-19T03:00");
  await page.getByRole("button", { name: "Ver hora UTC" }).click();
  await expect(page.locator("#utc-time")).toHaveText("En UTC: 2026-10-19T09:00:00.000Z");
  await expect(page.getByRole("region", { name: "Resultado de la tarea" })).toHaveCount(0);
  let posts = 0;
  page.on("request", (request) => {
    if (request.method() === "POST") posts++;
  });
  const response = page.waitForResponse((res) => res.request().method() === "POST");
  await page.getByRole("button", { name: "Correr tarea", exact: true }).click();
  expect((await response).status()).toBe(303);
  await expect(page.getByRole("region", { name: "Resultado de la tarea" })).toContainText(
    "0 purged, 0 waiting",
  );
  await expect(page.getByRole("region", { name: "Resultado de la tarea" })).toContainText(
    "2026-10-19T09:00:00.000Z",
  );
  const resultUrl = page.url();
  await page.reload();
  await expect(page).toHaveURL(resultUrl);
  await expect(page.getByRole("region", { name: "Resultado de la tarea" })).toContainText(
    "Listo, la tarea terminó.",
  );
  expect(posts).toBe(1);
});

test("invalid input stays next to the field and an unreadable result shows the plain form", async ({
  page,
}) => {
  await page.goto("/admin/tareas?resultado=anything&conteos=unreadable");
  await expect(page.getByRole("region", { name: "Resultado de la tarea" })).toHaveCount(0);
  await page.getByLabel("Fecha y hora").fill("");
  // Form defaults are not validation defaults: an empty submitted date is invalid.
  await page.getByRole("button", { name: "Correr tarea", exact: true }).click();
  await expect(page.locator("#time-error")).toContainText("Elige otra fecha y hora");
});

test("the manual daily email previews at 08:00 and reports when the switch is off", async ({
  page,
}) => {
  await page.goto("/admin/tareas");
  await page.getByLabel("Tarea", { exact: true }).selectOption("daily-admin-email");
  await page.getByLabel("Zona horaria").selectOption("America/Mexico_City");
  await page.getByLabel("Fecha y hora").fill("2026-10-19T08:00");
  await page.getByRole("button", { name: "Correr tarea", exact: true }).click();
  const result = page.getByRole("region", { name: "Resultado de la tarea" });
  await expect(result).toContainText("Listo, la tarea terminó.");
  await expect(result).toContainText("0 sent");
  await expect(result).toContainText("1 previewed");
  await expect(result).toContainText("0 failed");
  await expect(result).not.toContainText("@enmirumbo.test");
  await page.reload();
  await expect(result).toContainText("1 previewed");

  await withDatabase(async (db) => {
    await db.update(siteSettings).set({ dailyAdminEmailEnabled: false });
  });
  try {
    await page.getByLabel("Tarea", { exact: true }).selectOption("daily-admin-email");
    await page.getByLabel("Zona horaria").selectOption("America/Mexico_City");
    await page.getByLabel("Fecha y hora").fill("2026-10-19T08:00");
    await page.getByRole("button", { name: "Correr tarea", exact: true }).click();
    await expect(result).toContainText(
      "Se omitió el envío porque el correo diario está desactivado.",
    );
    await expect(result).toContainText("0 previewed");
    await expect(result).toContainText("1 disabled");
    await expect(result).toContainText("Listo, la tarea terminó.");
  } finally {
    await withDatabase(async (db) => {
      await db.update(siteSettings).set({ dailyAdminEmailEnabled: true });
    });
  }
});

test.describe("with JavaScript", () => {
  test.use({ javaScriptEnabled: true });

  test("the UTC instant follows the date and time as they change, with no Ver hora UTC", async ({
    page,
  }) => {
    await page.goto("/admin/tareas");
    await expect(page.getByRole("button", { name: "Ver hora UTC" })).toHaveCount(0);
    await page.getByLabel("Zona horaria").selectOption("America/Mexico_City");
    await page.getByLabel("Fecha y hora").fill("2026-10-19T03:00");
    await expect(page.locator("#utc-time")).toHaveText("En UTC: 2026-10-19T09:00:00.000Z");
    await page.getByLabel("Fecha y hora").fill("2026-10-19T21:30");
    await expect(page.locator("#utc-time")).toHaveText("En UTC: 2026-10-20T03:30:00.000Z");
  });
});
