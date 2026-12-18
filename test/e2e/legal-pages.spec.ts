// Scenarios of docs/specs/legal-pages.md on the built site, served by
// `astro preview` in workerd: the two legal pages answer from the files the
// build prerendered, inside the layout, without a draft mark, with their links and
// no locality, also with JavaScript off. The layout rules (390px, touch
// areas, brand) run on them in test/e2e/surfaces.spec.ts, which reaches them
// through the footer; the local robots behaviour is in test/e2e/robots.spec.ts.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import {
  PUBLICATION_DATE,
  RESPONSIBLE_NAME,
  RESPONSIBLE_ADDRESS,
  DIRECTORY_WHATSAPP,
} from "../../src/core/legal/placeholders.ts";
import { NOTICE_VERSION } from "../../src/core/legal/version.ts";

/** The file the build prerendered for a page. */
const prerenderedFile = (path: string) =>
  fileURLToPath(new URL(`../../dist/client${path}.html`, import.meta.url));

const PAGES = [
  {
    path: "/aviso-de-privacidad",
    title: "Aviso de privacidad — enmirumbo",
    h1: "Aviso de privacidad",
    updated: `Versión ${NOTICE_VERSION} · Última actualización: ${PUBLICATION_DATE}`,
    link: { name: "Términos y condiciones", href: "/terminos" },
  },
  {
    path: "/terminos",
    title: "Términos y condiciones — enmirumbo",
    h1: "Términos y condiciones",
    updated: `Última actualización: ${PUBLICATION_DATE}`,
    link: { name: "Aviso de privacidad", href: "/aviso-de-privacidad" },
  },
] as const;

for (const legal of PAGES) {
  // Scenarios: the owner opens the privacy notice; the resident opens the terms;
  // no draft mark
  test(`${legal.path} answers 200 inside the layout, with reviewed contact data and its date`, async ({
    page,
  }) => {
    const response = await page.goto(legal.path);

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(legal.title);
    await expect(page.getByRole("banner").getByRole("link", { name: "enmirumbo" })).toHaveAttribute(
      "href",
      "/",
    );
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(legal.h1);
    await expect(main.getByTestId("draft-mark")).toHaveCount(0);
    for (const datum of [RESPONSIBLE_NAME, RESPONSIBLE_ADDRESS, DIRECTORY_WHATSAPP]) {
      await expect(main).toContainText(datum);
    }
    await expect(main.getByTestId("last-updated")).toHaveText(legal.updated);
    await expect(
      main.getByRole("article").getByRole("link", { name: legal.link.name, exact: true }),
    ).toHaveAttribute("href", legal.link.href);
    // The tabs between the two documents, this one current.
    const tabs = main.getByRole("navigation", { name: "Documentos legales" });
    await expect(tabs.getByRole("link")).toHaveText([
      "Aviso de privacidad",
      "Términos y condiciones",
    ]);
    await expect(tabs.locator('[aria-current="page"]')).toHaveText(legal.h1);
    // The index "En esta página" leads to each section.
    const index = main.getByRole("navigation", { name: "En esta página" });
    const first = index.getByRole("link").first();
    const target = (await first.getAttribute("href")) ?? "";
    expect(target).toMatch(/^#[a-z0-9-]+$/);
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    await expect(page.locator(`h2${target}`)).toBeInViewport();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  // Scenario: no locality named (v2)
  test(`${legal.path} names no locality, and its footer has no line for the neighbours`, async ({
    page,
  }) => {
    await page.goto(legal.path);

    const text = [
      await page.title(),
      (await page.locator('meta[name="description"]').getAttribute("content")) ?? "",
      await page.locator("body").innerText(),
    ].join("\n");
    expect(text).not.toMatch(/tizayuca|hidalgo/i);
    await expect(page.getByTestId("neighbours-line")).toHaveCount(0);
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "Aviso de privacidad" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Términos y condiciones" })).toBeVisible();
  });

  // Scenario: the pages are static (v2): what answers is the file the build wrote
  test(`${legal.path} is served from the prerendered file, at its address without a slash`, async ({
    request,
  }) => {
    const prerendered = readFileSync(prerenderedFile(legal.path), "utf8");
    const response = await request.get(legal.path);

    expect(response.status()).toBe(200);
    expect(await response.text()).toBe(prerendered);
    const slash = await request.get(`${legal.path}/`, { maxRedirects: 0 });
    expect(slash.status()).toBe(307);
    expect(slash.headers()["location"]).toBe(legal.path);
  });
}

// Scenario: no client JavaScript (the content displays in full without it)
test.describe("with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });

  test("both pages display their whole content", async ({ page }) => {
    await page.goto("/aviso-de-privacidad");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(11);
    await expect(page.getByRole("heading", { name: "Tus derechos ARCO" })).toBeVisible();
    await page
      .getByRole("main")
      .getByRole("article")
      .getByRole("link", { name: "Términos y condiciones" })
      .click();
    await expect(page).toHaveURL(/\/terminos$/);
    await expect(page.getByRole("heading", { name: "Ley aplicable" })).toBeVisible();
  });
});

// Scenario: the Turnstile addendum (v2): the link leaves the site in a new tab
test("the notice links to Cloudflare's Turnstile privacy addendum in a new tab", async ({
  page,
}) => {
  await page.goto("/aviso-de-privacidad");

  const addendum = page.getByRole("link", { name: /Anexo de privacidad de Turnstile/ });
  await expect(addendum).toHaveAttribute(
    "href",
    "https://www.cloudflare.com/turnstile-privacy-policy/",
  );
  await expect(addendum).toHaveAttribute("target", "_blank");
  await expect(addendum).toHaveAttribute("rel", "noopener noreferrer");
});
