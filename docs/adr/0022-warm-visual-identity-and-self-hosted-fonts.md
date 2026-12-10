# ADR 0022: Warm visual identity, wine as the primary action and self-hosted fonts

- Status: accepted
- Date: 2026-12-10
- Owner: Alexis Zazueta

## Context

The rebuild kept the prototype's interface one to one (ADR 0002): a neutral palette with WhatsApp green (`#25D366`) as the only action colour of the site (PRD §5), and the system font stack, chosen so that no font is downloaded, nothing shifts when a font arrives, and the content security policy needs no font origin (`src/styles/global.css`, `base-layout`, "Palette and typography as reusable tokens with WhatsApp green as the primary action").

The product owner commissioned a redesign of the public site and the panel, delivered as a package outside the repository: tokens, components, a screen specification and reference pages. It changes three things this decision has to settle:

- **Colour.** With green as the action colour of everything, "Registra tu negocio gratis", "Buscar", "Aprobar y publicar" and the WhatsApp button all looked alike, and the green no longer said "this opens WhatsApp". The redesign uses a warm palette (ink `#2B1D1A`, background `#FFFBF5`, sand, cream, yellow, peach) with wine (`#A13A34`, 6.4:1 on the background, 6.6:1 under white text) as the primary action colour, and keeps WhatsApp green only for the buttons that open WhatsApp, with dark green text on it (7.5:1).
- **Type.** The redesign sets headings in Bricolage Grotesque (weights 600 to 800) and text in Inter (400 to 700). Both are under the SIL Open Font License 1.1.
- **Icons and logo.** The emojis used as category icons give way to an SVG sprite of the site, and the wordmark gains a symbol: a dotted route from a point to a pin, with "mi" highlighted.

PRD §6.2 asks for visible content in under two seconds on 4G, measured with Lighthouse on mobile, and PRD §6.7 allows no third-party JavaScript beyond Umami and Turnstile, under a content security policy whose `default-src` is `'self'` (`deployment`, "Every response carries the security headers and the content security policy (v2)"). The reference pages load the fonts from Google Fonts, which would add a third-party origin, a request that reveals every visitor's address to Google, and two connections before the first heading renders.

The two families are published as variable fonts. Fontsource packages them at exact versions (`@fontsource-variable/inter` and `@fontsource-variable/bricolage-grotesque`, 5.3.1, OFL-1.1) with one file per Unicode subset and axis. The latin subset covers every character of Spanish (á é í ó ú ü ñ ¿ ¡ « »). Its weight-axis files weigh 48 KB (Inter) and 41 KB (Bricolage Grotesque) as WOFF2.

## Decision

The site takes the warm palette of the redesign as its tokens, with wine as the primary action colour and WhatsApp green reserved for the buttons that open WhatsApp. This supersedes the line of PRD §5 that makes WhatsApp green "the action colour […] used only for the main action". On the card the WhatsApp button stays the main action, because it opens WhatsApp. Elsewhere the main action is wine, and there is at most one wine primary button per screen.

The site serves its own fonts and loads nothing from another origin:

- **Two files.** One WOFF2 per family, the latin subset of the variable font with only its weight axis, at most 100 KB together (89 KB today). They come from the two Fontsource packages at exact versions, are built into hashed files under `/_astro/` and are served with the long cache of the build's assets. No other subset, axis, style or family is shipped: an italic is the browser's synthetic one, and a character outside the latin subset falls back to the system stack.
- **Swap with matched fallbacks.** Each `@font-face` declares `font-display: swap`, so text renders at once in the fallback and never waits for a font. Each family has a metric-adjusted fallback face (`size-adjust`, `ascent-override`, `descent-override`) over the system font, so the swap barely moves the layout.
- **No new origin.** The fonts are same-origin, covered by `default-src 'self'`, so the content security policy does not change. Nothing reaches Google Fonts in any environment.
- **Measured, not assumed.** No font is preloaded at first. Lighthouse on mobile measures the home, a listing and a card. A preload, at most one and of the face that renders the largest text above the fold, is added only if that measurement shows it helps.

Tokens stay the only source of colours, sizes, radii and families, and `test/scripts/design-tokens.test.ts` keeps checking their contrast. The outline of form controls keeps the 3:1 non-text contrast that `base-layout` already requires. The package's field outline (`#CDB9A9`) reaches only 1.8:1 on the background, so the site uses a darker warm outline that reaches 3:1 instead. Icons come from one SVG sprite of the site, decorative and hidden from screen readers. No emoji is used as an icon.

The specifications describe the redesign as behaviour (`docs/specs/`, requirements added and amended on 2026-12-10). The package itself stays outside the repository.

## Consequences

Each colour now means something: wine is "do this here", green is "this opens WhatsApp", and yellow highlights. The brand looks like a place rather than a messaging app. The site gains a recognisable typeface without a third party, a cookie or a new origin.

The cost is about 89 KB of fonts on a first visit, cached after that, and a swap that can repaint headings once. On Lighthouse's mobile throttling that is roughly half a second of extra transfer. It competes with the photos, so the budget of PRD §6.2 now has a new consumer. The Lighthouse check on the home, a listing and a card must show it holds before the redesign ships. If it does not, the first lever is the preload above, and the second is dropping Bricolage Grotesque for headings in favour of Inter's heavier weights.

Two npm packages join the dependencies, at exact versions, and their licences travel with them. The share image of each locality (`src/assets/share/`) and the favicon still carry the old palette until they are redrawn with the new logo, which `base-layout` already says is done by hand.

The system-font decision recorded in `src/styles/global.css` and in `base-layout`'s token requirement is superseded. A later change of typeface is a change of these two packages and their `@font-face` rules, and does not need a new origin.
