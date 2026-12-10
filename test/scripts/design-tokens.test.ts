// Scenarios of docs/specs/base-layout.md, requirements on the palette and
// typography as reusable tokens, "Base accessibility from PRD §8" (contrast of
// the tokens, outline of controls, touch areas) and "Mobile-first design with
// no horizontal scroll" (no class that blocks the collapse, in the code of the
// components). The served HTML is checked by test/e2e/surfaces.spec.ts.
import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { collapseProblems } from "../responsive-rules.ts";
import { filesUnder, ROOT } from "./source-files.ts";

const CSS_FILE = "src/styles/global.css";
const css = readFileSync(join(ROOT, CSS_FILE), "utf8");
const theme = /@theme\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
const tokens = new Map(
  [...theme.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6});/gi)].map(([, name, hex]) => [
    name ?? "",
    hex ?? "",
  ]),
);
const allFontFaces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, body]) => body ?? "");
// The faces that load a file; the metric-adjusted fallbacks use `local()` only.
const fontFaces = allFontFaces.filter((face) => /url\(/.test(face));
const fallbackFaces = allFontFaces.filter((face) => !/url\(/.test(face));

function token(name: string): string {
  const hex = tokens.get(name);
  if (hex === undefined) throw new Error(`no colour token --color-${name} in ${CSS_FILE}`);
  return hex;
}

function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

/** Relative luminance, WCAG 2.1. */
function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio, WCAG 2.1. */
function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** The last comment above a token's declaration. */
function commentOf(name: string): string {
  const at = theme.indexOf(`--color-${name}:`);
  if (at < 0) throw new Error(`no colour token --color-${name} in ${CSS_FILE}`);
  const before = theme.slice(0, at);
  return before.slice(before.lastIndexOf("/*"));
}

const sources = filesUnder(join(ROOT, "src")).filter((file) => /\.(astro|ts|css)$/.test(file));
const components = sources.filter((file) => file.endsWith(".astro"));

/** The literal class attributes of an .astro file. */
function classAttributesOf(source: string): string[] {
  return [...source.matchAll(/\bclass="([^"]*)"/g)].map(([, list]) => list ?? "");
}

// The slugs of the categories (drizzle/0007_categories_trades.sql).
const CATEGORY_SLUGS = [
  ...readFileSync(join(ROOT, "drizzle/0007_categories_trades.sql"), "utf8")
    .split('INSERT INTO "trades"')[0]!
    .matchAll(/\('[^']+', '([a-z0-9-]+)'\)/g),
].map(([, slug]) => slug ?? "");

// The names of Tailwind's default palette. Those that are also tokens of ours
// (white, orange, yellow) are only loose with a shade, as `bg-yellow-500`.
const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black";
const COLOUR_UTILITY = new RegExp(
  `\\b(?:bg|text|border|ring|outline|fill|stroke|decoration|divide|placeholder|accent|caret|shadow|from|via|to)-((?:${PALETTE})(?:-[a-z0-9]+)*)\\b`,
  "g",
);

describe("Palette and typography as reusable tokens, with wine as the primary action", () => {
  it("wine is a token documented as the primary action colour", () => {
    expect(token("brand")).toBe("#a13a34");
    expect(token("brand-strong")).toBe("#7e2c27");
    expect(commentOf("brand")).toMatch(/THE PRIMARY ACTION COLOUR/);
  });

  it("WhatsApp green is a token documented as reserved for the buttons that open WhatsApp", () => {
    expect(token("action")).toBe("#25d366");
    expect(token("whatsapp-hover")).toBe("#1fb85a");
    expect(token("whatsapp-ink")).toBe("#0b2e1a");
    expect(theme.slice(0, theme.indexOf("--color-action:"))).toMatch(
      /WhatsApp green: ONLY the buttons that open WhatsApp/,
    );
  });

  it("the neutrals are warm: no channel of a neutral is under its blue", () => {
    for (const name of ["background", "surface", "cream", "line", "control", "ink", "ink-muted"]) {
      const [r, g, b] = channels(token(name));
      expect(r >= g && g >= b, `--color-${name} ${token(name)}`).toBe(true);
    }
  });

  it("every category has its background, named by its slug", () => {
    expect(CATEGORY_SLUGS.length).toBeGreaterThanOrEqual(8);
    for (const slug of CATEGORY_SLUGS) expect(token(`category-${slug}`)).toMatch(/^#/);
    const categoryTokens = [...tokens.keys()].filter((name) => name.startsWith("category-"));
    expect(categoryTokens.toSorted()).toEqual(
      CATEGORY_SLUGS.map((s) => `category-${s}`).toSorted(),
    );
  });

  it("the typography is two tokens: Bricolage Grotesque for titles, Inter for text", () => {
    expect(theme).toMatch(/--font-display:\s*"Bricolage Grotesque",[^;]*sans-serif;/);
    expect(theme).toMatch(/--font-sans:\s*Inter,[^;]*sans-serif;/);
  });

  it("the corners and the content width are tokens", () => {
    expect(theme).toMatch(/--radius-field:\s*10px;/);
    expect(theme).toMatch(/--radius-control:\s*14px;/);
    expect(theme).toMatch(/--radius-card:\s*16px;/);
    expect(theme).toMatch(/--radius-block:\s*20px;/);
    expect(theme).toMatch(/--container-content:\s*1120px;/);
  });

  // Scenario: the layout consumes only tokens
  it("Tailwind's default palette is removed, so only tokens are colours", () => {
    expect(theme).toMatch(/--color-\*:\s*initial;/);
  });

  it("no source file outside the tokens writes a loose colour or font", () => {
    const problems = sources
      .filter((file) => !file.endsWith(CSS_FILE))
      .flatMap((file) => {
        const source = readFileSync(file, "utf8");
        const loose = [
          /#[0-9a-f]{3,8}\b/gi,
          /\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/gi,
          /\bfont-family\b/gi,
          /@font-face/gi,
          /\b[a-z-]+-\[(?:#|rgb|hsl|color:)/g,
        ].flatMap((pattern) => [...source.matchAll(pattern)].map(([match]) => match));
        const palette = [...source.matchAll(COLOUR_UTILITY)]
          .filter(([, name]) => !tokens.has(name ?? ""))
          .map(([match]) => match);
        return [...loose, ...palette].map((match) => `${relative(ROOT, file)}: ${match}`);
      });
    expect(problems).toEqual([]);
  });

  it("the guard of loose palette colours tells tokens from Tailwind's palette", () => {
    const loose = (list: string) =>
      [...list.matchAll(COLOUR_UTILITY)].filter(([, name]) => !tokens.has(name ?? ""));
    expect(loose("bg-white text-white/80 bg-yellow bg-yellow-hover bg-orange")).toEqual([]);
    for (const list of ["bg-yellow-500", "text-gray-600", "bg-black", "border-white-50"]) {
      expect(loose(list), list).not.toEqual([]);
    }
  });

  it("the layout, the header and the footer are navigation: they never use WhatsApp green", () => {
    for (const file of [
      "src/layouts/BaseLayout.astro",
      "src/components/SiteHeader.astro",
      "src/components/SiteFooter.astro",
    ]) {
      expect(classAttributesOf(readFileSync(join(ROOT, file), "utf8")).join(" "), file).not.toMatch(
        /-action\b|-action-|-whatsapp-/,
      );
    }
  });
});

describe("Self-hosted fonts", () => {
  it("there are two faces, Inter and Bricolage Grotesque", () => {
    expect(
      fontFaces
        .map((face) => /font-family:\s*"([^"]+)"/.exec(face)?.[1] ?? "")
        .toSorted((a, b) => a.localeCompare(b)),
    ).toEqual(["Bricolage Grotesque", "Inter"]);
  });

  it.for(fontFaces.map((face) => [face]))(
    "each face is a local variable WOFF2 of the latin subset, with swap",
    ([face = ""]) => {
      expect(face).toMatch(/font-display:\s*swap;/);
      const sources = [...face.matchAll(/url\(\s*"?([^")]+)"?\s*\)\s*format\("([^"]+)"\)/g)];
      expect(sources).toHaveLength(1);
      const [, url = "", format] = sources[0]!;
      expect(format).toBe("woff2");
      // A file of an npm package that Vite bundles under /_astro/: never an
      // origin, a protocol-relative address or a data: URL.
      expect(url).toMatch(
        /^@fontsource-variable\/[a-z-]+\/files\/[a-z-]+-latin-wght-normal\.woff2$/,
      );
    },
  );

  it("each font has a metric-adjusted local fallback, named in its stack right after it", () => {
    const named = fallbackFaces.map((face) => /font-family:\s*"([^"]+)"/.exec(face)?.[1] ?? "");
    expect(named.toSorted((a, b) => a.localeCompare(b))).toEqual([
      "Bricolage Fallback",
      "Inter Fallback",
    ]);
    expect(allFontFaces).toHaveLength(fontFaces.length + fallbackFaces.length);
    for (const face of fallbackFaces) {
      // No file, no origin: only fonts already on the device.
      expect(face).toMatch(/src:\s*local\(/);
      expect(face).not.toMatch(/url\(|https?:|\/\//);
      for (const descriptor of [
        "size-adjust",
        "ascent-override",
        "descent-override",
        "line-gap-override",
      ]) {
        expect(face).toMatch(new RegExp(`${descriptor}:\\s*[0-9.]+%;`));
      }
    }
    expect(theme).toMatch(/--font-display:\s*"Bricolage Grotesque",\s*"Bricolage Fallback",/);
    expect(theme).toMatch(/--font-sans:\s*Inter,\s*"Inter Fallback",/);
  });

  it("the stylesheet loads no other font file or stylesheet: no subset beyond latin reaches the build", () => {
    expect([...css.matchAll(/url\(/g)]).toHaveLength(fontFaces.length);
    expect([...css.matchAll(/@import\s+"([^"]+)"/g)].map(([, path]) => path)).toEqual([
      "tailwindcss",
    ]);
  });

  it("no source file names a font origin", () => {
    const problems = sources.flatMap((file) =>
      [
        ...readFileSync(file, "utf8").matchAll(/fonts\.(?:googleapis|gstatic)\.com|use\.typekit/g),
      ].map(([match]) => `${relative(ROOT, file)}: ${match}`),
    );
    expect(problems).toEqual([]);
  });

  it("the font packages are pinned to exact versions", () => {
    const { dependencies } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    for (const name of ["@fontsource-variable/inter", "@fontsource-variable/bricolage-grotesque"]) {
      expect(dependencies[name], name).toMatch(/^\d+\.\d+\.\d+$/);
    }
  });
});

describe("Base accessibility from PRD §8", () => {
  const LIGHT_BACKGROUNDS = ["background", "surface", "cream", "white"];

  // Scenario: AA contrast of the tokens, for every text and background pair
  // the screens use.
  it.for([
    ...["ink", "ink-muted", "brand", "brand-strong", "error-ink", "action-strong"].flatMap((text) =>
      LIGHT_BACKGROUNDS.map((background) => [text, background]),
    ),
    // Buttons: the main one, its hover, the green one with white text.
    ["white", "brand"],
    ["white", "brand-strong"],
    ["white", "action-strong"],
    // The WhatsApp button and its hover.
    ["whatsapp-ink", "action"],
    ["whatsapp-ink", "whatsapp-hover"],
    ["ink", "action"],
    // Highlights, notices and errors.
    ["ink", "yellow"],
    ["ink", "yellow-hover"],
    ["ink", "peach"],
    ["ink", "warning-surface"],
    ["ink", "error-surface"],
    ["error-ink", "error-surface"],
    // The category backgrounds, with ink text and brand-strong icons.
    ...CATEGORY_SLUGS.flatMap((slug) => [
      ["ink", `category-${slug}`],
      ["brand-strong", `category-${slug}`],
    ]),
    // The footer.
    ["footer-ink", "ink"],
    ["footer-muted", "ink"],
  ])("%s on %s reaches AA (at least 4.5:1)", ([text = "", background = ""]) => {
    expect(contrast(token(text), token(background))).toBeGreaterThanOrEqual(4.5);
  });

  it("the accents as text do not reach AA, which is why they are never small text", () => {
    for (const accent of ["action", "coral", "terracotta", "orange", "peach", "yellow"]) {
      expect(contrast(token(accent), token("background")), accent).toBeLessThan(4.5);
    }
  });

  // Scenarios: form control outline; secondary button outline; the border of
  // a field with an error.
  it.for([
    ...LIGHT_BACKGROUNDS.map((background) => ["control", background]),
    ...LIGHT_BACKGROUNDS.map((background) => ["error", background]),
  ])("the outline %s on %s reaches 3:1", ([outline = "", background = ""]) => {
    expect(contrast(token(outline), token(background))).toBeGreaterThanOrEqual(3);
  });

  // Scenario: touch areas. min-h-11 is 44px while nobody redefines the spacing.
  it("min-h-11 measures 44px: the spacing scale is Tailwind's", () => {
    expect(css).not.toMatch(/--spacing\s*:/);
  });
});

describe("Mobile-first design with no horizontal scroll", () => {
  // Scenario: no public screen blocks responsive collapse (in the code; the
  // served HTML is checked end to end).
  it("no component writes a class that blocks the collapse", () => {
    expect(components.length).toBeGreaterThanOrEqual(5);
    const problems = components.flatMap((file) =>
      classAttributesOf(readFileSync(file, "utf8")).flatMap((list) =>
        collapseProblems(list).map((problem) => `${relative(ROOT, file)}: ${problem}`),
      ),
    );
    expect(problems).toEqual([]);
  });

  it("the guard catches what it guards", () => {
    for (const list of [
      "whitespace-nowrap",
      "sm:truncate",
      "min-w-64",
      "w-[420px]",
      "grid-cols-2",
      "flex-nowrap",
      "grid sm:grid-cols-2",
    ]) {
      expect(collapseProblems(list), list).not.toEqual([]);
    }
    for (const list of [
      "min-w-0",
      "grid grid-cols-1 sm:grid-cols-2",
      "max-w-3xl break-all min-h-11",
    ]) {
      expect(collapseProblems(list), list).toEqual([]);
    }
  });
});
