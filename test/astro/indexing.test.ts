// EMR-61: exercise the production routes with local data fixtures only.
import type { APIContext } from "astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { afterEach, beforeAll, describe, expect, it, vi } from "vite-plus/test";
import { withDb } from "../../src/core/db/client.ts";
import type { ServedLocality } from "../../src/core/locality/served.ts";
import { SITE_PAGES } from "../../src/core/seo/sitemap.ts";
import { withRobotsPolicy } from "../../src/lib/robots.ts";
import Root from "../../src/pages/index.astro";
import ReportThanks from "../../src/pages/[state]/[municipality]/reportar/gracias.astro";
import Privacy from "../../src/pages/aviso-de-privacidad.astro";
import Terms from "../../src/pages/terminos.astro";
import { GET as robots } from "../../src/pages/robots.txt.ts";
import { GET as sitemap } from "../../src/pages/sitemap.xml.ts";
import { env } from "./cloudflare-workers.ts";

vi.mock("../../src/core/db/client.ts", () => ({ withDb: vi.fn() }));

const LOCALITY: ServedLocality = {
  code: "98001",
  name: "Pueblo Uno",
  slug: "pueblo-uno",
  state: { code: "98", name: "Estado de prueba 98", slug: "estado-de-prueba-98" },
  timeZone: "America/Mexico_City",
  contactWhatsapp: "7719990001",
  othersActive: true,
  seat: null,
};
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});
afterEach(() => {
  for (const key of Object.keys(env)) delete env[key as keyof Env];
  env.ENVIRONMENT = "local";
  vi.resetAllMocks();
});

function production(): void {
  Object.assign(env, { ENVIRONMENT: "prod", SITE_URL: "https://enmirumbo.com" });
}

describe("Production opens only indexable pages", () => {
  it("robots opens production with active-locality exclusions and its SITE_URL sitemap", async () => {
    production();
    vi.mocked(withDb).mockResolvedValue([LOCALITY]);
    const response = withRobotsPolicy(await robots({} as APIContext), env.ENVIRONMENT);
    expect(response.headers.has("X-Robots-Tag")).toBe(false);
    const text = await response.text();
    expect(text).toContain("Disallow: /admin\n");
    expect(text).toContain("Disallow: /estado-de-prueba-98/pueblo-uno/buscar\n");
    expect(text).toContain("Disallow: /estado-de-prueba-98/pueblo-uno/negocio/*/reportar\n");
    expect(text).toContain("Disallow: /estado-de-prueba-98/pueblo-uno/reportar/gracias\n");
    expect(text).toContain("Disallow: /estado-de-prueba-98/pueblo-uno/registro/gracias\n");
    expect(text).toContain("Sitemap: https://enmirumbo.com/sitemap.xml\n");
    expect(text).not.toMatch(/^Disallow: \/$/m);
    expect(text).not.toContain("editar");
  });

  it.for(["dev", "stage", "production", undefined] as const)(
    "%j: robots stays closed without a database read",
    async (environment) => {
      if (environment !== undefined) env.ENVIRONMENT = environment as Env["ENVIRONMENT"];
      else delete env.ENVIRONMENT;
      expect(await (await robots({} as APIContext)).text()).toBe("User-agent: *\nDisallow: /\n");
      expect(withDb).not.toHaveBeenCalled();
    },
  );

  it("production sitemap is served without global noindex, with absolute legal URLs and no coming-soon root", async () => {
    production();
    vi.mocked(withDb).mockResolvedValue(SITE_PAGES);
    const response = withRobotsPolicy(await sitemap({} as APIContext), env.ENVIRONMENT);
    expect(response.headers.has("X-Robots-Tag")).toBe(false);
    const xml = await response.text();
    expect(xml).toContain("<loc>https://enmirumbo.com/aviso-de-privacidad</loc>");
    expect(xml).toContain("<loc>https://enmirumbo.com/terminos</loc>");
    expect(xml).not.toContain("<loc>https://enmirumbo.com/</loc>");
  });

  it("the actual root is noindex with no active locality and indexable with several", async () => {
    production();
    for (const active of [
      [],
      [LOCALITY, { ...LOCALITY, code: "98002", slug: "pueblo-dos", name: "Pueblo Dos" }],
    ]) {
      vi.mocked(withDb).mockResolvedValue(active);
      const response = await container.renderToResponse(Root, {
        partial: false,
        request: new Request("https://enmirumbo.com/"),
      });
      expect(response.status).toBe(200);
      const html = await response.text();
      if (active.length === 0) {
        expect(html).toContain('<meta name="robots" content="noindex, follow">');
        expect(html).not.toContain('rel="canonical"');
        expect(html).not.toContain('property="og:url"');
      } else {
        expect(html).not.toContain('name="robots"');
        expect(html).toContain('<link rel="canonical" href="https://enmirumbo.com/">');
      }
    }
  });

  it("the report thank-you route remains noindex in production", async () => {
    production();
    vi.mocked(withDb).mockResolvedValue({ id: "b5q68b2e72", name: "Negocio Ficticio" });
    const html = await container.renderToString(ReportThanks, {
      partial: false,
      locals: { locality: LOCALITY } as App.Locals,
      request: new Request(
        "https://enmirumbo.com/estado-de-prueba-98/pueblo-uno/reportar/gracias?negocio=b5q68b2e72",
      ),
    });
    expect(html).toContain('<meta name="robots" content="noindex, follow">');
    expect(html).not.toContain('rel="canonical"');
  });

  it.for([
    ["/aviso-de-privacidad", Privacy],
    ["/terminos", Terms],
  ] as const)("%s is indexable in production with its own canonical", async ([path, page]) => {
    production();
    const html = await container.renderToString(page, { partial: false });
    expect(html).not.toContain('name="robots"');
    expect(html).toContain(`<link rel="canonical" href="https://enmirumbo.com${path}">`);
    expect(withDb).not.toHaveBeenCalled();
  });
});
