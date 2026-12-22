# enmirumbo

A hyperlocal business directory, starting in Tizayuca, Hidalgo. Businesses register from a phone, a person verifies each one before it is published, and residents contact them through WhatsApp.

This repository is being rebuilt from scratch. The code is public for reading only; see [LICENSE](LICENSE). External contributions are not accepted; see [CONTRIBUTING.md](CONTRIBUTING.md).

- Product: [docs/PRD.md](docs/PRD.md)
- Specifications: [docs/specs/](docs/specs/)
- Decisions: [docs/adr/](docs/adr/)

## Stack

- [Astro](https://astro.build/) in server mode on Cloudflare Workers, through `@astrojs/cloudflare`. A custom Worker entry (`src/worker.ts`) sends requests to Astro and also handles the scheduled jobs.
- Tailwind CSS 4. The palette and the typography are tokens in `src/styles/global.css`; Tailwind's default palette is removed, so a colour that is not a token does not exist. The font is the system font stack: nothing is downloaded.
- [Vite+](https://viteplus.dev/) (`vp`) as the toolchain: pnpm, Oxlint, Oxfmt, Vitest and Vite Task. Prettier formats `.astro` files until Oxfmt supports them.
- npm dependencies are upgraded monthly by hand, with a manual pull request for each Dependabot security alert. Upgrade `vite-plus`, Vite+ core and `vitest` together through the catalog in `pnpm-workspace.yaml`.
- PostgreSQL 18 (Neon in the cloud, Docker locally) through Hyperdrive, with the `pg` driver and Drizzle ORM and Drizzle Kit.
- Tests run inside workerd with `@cloudflare/vitest-plugin`; Astro pages and components are rendered in Node with Astro's Container API (`test/astro/`); end-to-end tests use Playwright.

## Requirements

- [Vite+](https://viteplus.dev/guide/) installed globally. It provides Node.js 24 and pnpm 12, the versions declared in `package.json`.
- Git 2.32 or later.
- [Docker](https://www.docker.com/) with Compose, for the local database.

## Run locally

```sh
vp install                           # dependencies and the pre-commit hook
vp exec playwright install chromium  # once, for the end-to-end tests
vp run dev                           # http://localhost:4321
```

The dev server, the build and the preview run Astro in workerd, the Workers runtime. Astro's commands are tasks: `vp dev`, `vp build` and `vp preview` run plain Vite and do not work in this project.

| Command            | What it does                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `vp run dev`       | Starts the dev server at http://localhost:4321.                                                                                                                                |
| `vp run build`     | Builds the site and the Worker into `dist/`.                                                                                                                                   |
| `vp run preview`   | Serves the build at http://localhost:4321.                                                                                                                                     |
| `vp check`         | Formats, lints and type checks.                                                                                                                                                |
| `vp run check:all` | Runs `vp check`, Prettier on `.astro` files, `astro check` and a Worker types check.                                                                                           |
| `vp test`          | Runs the tests inside workerd.                                                                                                                                                 |
| `vp run e2e`       | Builds, migrates and seeds the database, then runs the Playwright tests (port `E2E_PORT`, 4321 by default), including a full 390px admin-panel audit with JavaScript disabled. |
| `vp run fmt:astro` | Formats `.astro` files with Prettier.                                                                                                                                          |
| `vp run types`     | Regenerates `worker-configuration.d.ts` after a change to `wrangler.jsonc`.                                                                                                    |

### Admin panel

`/admin` is protected by Cloudflare Access ([ADR 0010](docs/adr/0010-admin-access-with-cloudflare-access.md)), and the Worker verifies the Access token on every request. Locally it opens without signing in, as `admin@enmirumbo.test`, because `wrangler.jsonc` sets `ENVIRONMENT` to `local`; that identity works only on `localhost`. What a person may do in the panel comes from the database ([Panel users and roles](#panel-users-and-roles)), and the local identity is no exception: until it is a user with a role, `/admin` answers 403. To make it a super admin of the local database, once:

```sh
docker compose exec -T postgres psql -U enmirumbo enmirumbo <<'SQL'
INSERT INTO users (email, name) VALUES ('admin@enmirumbo.test', 'Admin local') ON CONFLICT DO NOTHING;
INSERT INTO role_assignments (user_id, role_id, role_scope)
SELECT u.id, r.id, r.scope FROM users u, roles r
WHERE u.email = 'admin@enmirumbo.test' AND r.key = 'super_admin'
ON CONFLICT DO NOTHING;
SQL
```

The end-to-end tests do the same in their own database (`test/e2e/local-admin.ts`). The Worker variables that configure Access (all of them are in [Deployment](#deployment)):

| Variable             | What it is                                                                    |
| -------------------- | ----------------------------------------------------------------------------- |
| `ENVIRONMENT`        | `local`, `dev`, `stage` or `prod`. Any other value, or none, closes `/admin`. |
| `ACCESS_TEAM_DOMAIN` | The Access team domain, `urekz.cloudflareaccess.com`.                         |
| `ACCESS_AUD`         | The AUD tag of the `enmirumbo admin` Access application. Empty locally.       |

The shared panel navigation, including the panel home, has a 44px-tall "Salir" link to Cloudflare Access's same-host logout path, `/cdn-cgi/access/logout`. It remains visible locally, where Cloudflare Access is not in front. For phone use, checkbox and radio controls stay 20–24px while their associated label rows provide the 44px tap target.

The review screens ([admin-review](docs/specs/admin-review.md)) read through `HYPERDRIVE_FRESH` and show each person only the localities where a role lets them see each part (`src/core/review/scope.ts`): the "Alta nueva" rows need `businesses.review`, the "Edición" rows and the detail of an edit `edits.review`, the reported cards and their reports `reports.manage`, the audit log and the section of entries of a card's detail `audit_log.view`, and the detail of a card, with its row in the list, any permission that acts on a card. A screen with nothing to show answers 403; a card of another locality answers 404. Every date is written in the time zone of the card's locality.

| Address                              | Screen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin`                             | "Registros por revisar": the cards in review and the pending edits of published cards, one row per card, oldest first by when each entered the queue (its registration or resubmission, or its last unpublishing, the later; an edit, when it was sent), labelled "Alta nueva", "Reenvío" (a rejected card its owner sent again) or "Edición", with "Lleva más de 48 horas" and their count; below, "Negocios reportados", the cards with unattended reports.                                                                                                                                                  |
| `/admin/negocios`                    | "Todos los negocios": every card, most recently registered first, 25 a page ("Página n de m", "Ver más antiguos", "Ver más nuevos"), with a status filter (`?estado=en-revision`, `publicados`, `rechazados`) and a search by name or WhatsApp (`?q=`), all links or a GET form. Its rows show only name, zone, registration date and status.                                                                                                                                                                                                                                                                  |
| `/admin/bitacora`                    | "Bitácora": the audit log, newest first, 25 a page, each row with the moment in its locality's time zone, who did it, the action and the previous status in Spanish, and the card (its identifier as a link while it exists and the user may open a card's detail in the entry's locality, and only its identifier and "Ficha borrada" once it was deleted or the user may not open it). Read-only, with the locality filter when there are two or more, `?localidad=` and `?pagina=`; it needs `audit_log.view` in the entries' localities, and the queue and the panel home link to it as "Ver la bitácora". |
| `/admin/registros/<id>`              | The detail of a card: everything it captured, its postal code included, its photo, its status, origin, dates, consent record, unpublishing trace, the rejection a resubmission answered ("La rechazaste antes por: …") and since when it has a management link, its unattended reports, each with "Marcar como atendido", and "Escribirle por WhatsApp"; then the actions its status and the user's permissions allow: approving and rejecting a card in review, unpublishing a published card and "Generar un enlace nuevo", and "Borrar definitivamente" for any card.                                       |
| `/admin/registros/<id>/rechazado`    | The confirmation of a rejection: "Registro rechazado." and "Avisarle por WhatsApp" with the reason stored. Any card that is not rejected goes back to its detail.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/admin/registros/<id>/despublicado` | The confirmation of an unpublishing: "Ya la despublicaste." and "Avisarle por WhatsApp" with the reason stored. Any card that was not unpublished goes back to its detail.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `/admin/registros/<id>/borrar`       | The confirmation of a permanent deletion, the first of its two steps: the warning with the business's name, the reminder of the ARCO procedure and "Escribe BORRAR para confirmar". Opening it deletes nothing.                                                                                                                                                                                                                                                                                                                                                                                                |
| `/admin/borrado`                     | What a deletion did, under no card's address: "Ya se borró para siempre.", or, with `?foto=pendiente`, that the photo may still be seen a while because the cache could not be purged yet.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `/admin/ediciones/<n>`               | The detail of a pending edit: what is published against what the owner sent, field by field, with "Cambió", the photo it proposes and, when it changes the WhatsApp, the warning and the button to the new number; while it is pending, the forms "Aplicar los cambios" and "Descartar los cambios".                                                                                                                                                                                                                                                                                                           |
| `/admin/ediciones/<n>/aplicada`      | The confirmation of an applied edit: "Listo, la ficha ya se actualizó.", that the site takes up to a minute to show it, and "Avisarle por WhatsApp" with the card's public address. Any edit that is not applied, or whose card is no longer published, goes back to its detail.                                                                                                                                                                                                                                                                                                                               |
| `/admin/ediciones/<n>/descartada`    | The confirmation of a discarded edit: "Cambios descartados." and "Avisarle por WhatsApp" with the reason stored. Any edit that is not discarded goes back to its detail.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `/admin/colonias`                    | The zones of a locality (`?localidad=<INEGI code>`, or the first active one), hidden ones included, each with its type, postal code and URL: "Ocultar" and "Mostrar", "Cambiarle el nombre" and "Agregar una colonia", which asks for the postal code too. It needs `zones.manage` in the locality, and the queue links to it as "Administrar colonias".                                                                                                                                                                                                                                                       |

The detail also offers "Editar ficha" and "Mandar copia de sus datos por WhatsApp" with `businesses.edit` in the card's locality. Rectification at `/admin/registros/<id>/editar` reuses the registration form and its validation, without the public anti-bot fields; it saves directly in any status, requires a local catalogue zone for published cards (hidden zones marked "(oculta)" included), keeps the registration's free-text zone option for cards in review or rejected, keeps owner edits waiting, and allows photo replacement or removal through the usual upload, deletion and cache purge. Contact changes and their `edit_contact` audit entry commit together. The 303 confirmation at `/admin/registros/<id>/editado` says "Cambios guardados." and, for a published card, that the site may take a minute. The data copy includes the captured fields, trades, privacy notice acceptance and whether a photo is stored, never its address or internal review data; it opens WhatsApp for the admin to send it.

The detail of a card in review offers, to whoever holds `businesses.review` in its locality, "Aprobar" and "Rechazar" (admin-review, the approval and rejection requirements), each a form posted to the detail itself with an Astro Action under the `admin` key (`admin.approve`, `admin.reject` in `src/actions/index.ts`; `src/lib/review.ts`), which starts with `requireAdmin`, takes the card from the page's address and checks `businesses.review` again in the card's locality (`src/core/review/decision.ts`): a card the user may not see answers 404, one they see but may not decide on 403.

- Approving (`src/core/review/approval.ts`): 0 to 3 trades of the catalogue ("Elige máximo 3 giros"), a zone of the locality when the business wrote "Otra" ("Elige la colonia de este negocio"; the hidden zones are offered too, marked "(oculta)", since a business that typed one arrived as "Otra"), and the origin. In one transaction, only while the card is still `in_review` (a conditional update: of two approvals at once exactly one wins), the card is published with its date, its trades become the chosen ones, and `issueManagementLink` gives it its link. The answer to that POST is the confirmation, "Ya quedó publicado.", with "Mándale el mensaje ahora: este enlace solo se ve aquí." and "Avisarle por WhatsApp", whose message carries the card's public address and the management link, both absolute from `SITE_URL`: the only screen that ever shows a link. It is never redirected to an address of its own, which would put the token in the address and the browser's history; the panel's answers are `no-store`, and sending the form again finds the card resolved, "Este registro ya lo habías resuelto.", with no new link. The form opens with the card's trades and origin, so publishing an unpublished card again keeps them, and that also gives it a new link.
- Rejecting (`src/core/review/rejection.ts`): a reason of up to 500 characters, never trimmed ("Escribe por qué lo rechazas", or the message to shorten it, with the reason back whole; the field has no `maxlength`, which would cut a pasted text without a word). In one transaction, only while the card is in review, the card is rejected with its date and reason and the audit log gets its entry: the Access email, the locality, the card, `reject` and `in_review`, never the card's data. The answer is a 303 to `/admin/registros/<id>/rechazado`.
- A failed form comes back with what the admin chose or wrote and each error next to its field. Approving writes no entry of the audit log.

Attending a report and resolving a pending edit (admin-review, "Attending a report and resolving a pending edit are forms of their details, and their action checks everything again (v2)") follow the same pattern, each with its own action under `admin`:

- "Marcar como atendido" (`admin.attendReport`, `src/core/review/attend.ts`, `src/lib/report-review.ts`), on each unattended report of a card's detail, needs `reports.manage` in its locality. It names its report in a field, and a report of another card answers the same 404 as one that does not exist. One conditional write marks it attended with its date while it is still pending; the answer is the detail itself, opened on "Reporte atendido.", or "Este reporte ya lo habías atendido." (409) when it was attended before, which is what a reload finds. The card does not change, and the queue's "Negocios reportados" counts it at once.
- "Aplicar los cambios" (`admin.applyEdit`, `src/core/review/apply.ts`) and "Descartar los cambios" (`admin.discardEdit`, `src/core/review/discard.ts`), on the detail of a pending edit, need `edits.review` in its locality (`editToResolve`, `src/core/review/edit-decision.ts`; `src/lib/edit-review.ts`). An edit no longer pending says "Estos cambios ya los habías resuelto." or, when a newer one superseded it, "Estos cambios ya no son los últimos: el negocio mandó otros más nuevos."; a card no longer published applies and discards nothing (the notice of a discard says the card is still published), and the edit keeps waiting. Applying an edit that proposes "Otra" asks for a zone of the locality, hidden ones marked "(oculta)", as the approval does ("Elige la colonia de este negocio"), and keeps the owner's text. One transaction locks the card first, as the owner's save does, refuses a WhatsApp that another card of the locality has ("Ese número ya está en otra ficha: no se pudieron aplicar los cambios."), marks the edit applied while it is still pending and copies to the card exactly the fields of the form, its postal code included (an edit saved before the form asked for it leaves the card's), and the photo it asks for; the database derives the search columns again. Discarding takes a reason with the rejection's rules ("Escribe por qué descartas los cambios") and marks the edit discarded while it is still pending, taking off it the key of its new photo; the card does not change. The photo the card no longer names, or the new photo of a discarded edit, is deleted after the save with `deletePhoto`, which also purges it from the media hostname's cache. Each answers a 303 to its confirmation. None of the three writes to the audit log.

The detail of a published card offers "Despublicar" to whoever holds `businesses.unpublish` in its locality and "Generar un enlace nuevo" to whoever holds `links.manage`, both posted to the detail itself (`admin.unpublish`, `admin.newLink`); any card offers "Borrar definitivamente" to whoever holds `businesses.delete`, a link to its confirmation, which posts `admin.deleteCard` (admin-review, "Unpublishing, a new link and the permanent deletion are forms of the detail, and their actions check everything again (v2)"). Each checks the same things as the decisions, its own permission included.

- Unpublishing (`src/core/review/unpublish.ts`): a reason of up to 500 characters, never trimmed, that the form warns goes to the business by WhatsApp. In one transaction, only while the card is published, it goes back to `in_review` with the date and the reason, and the audit log gets its entry (`unpublish`, `published`). The answer is a 303 to `/admin/registros/<id>/despublicado`. Nothing else of the card changes: the queue shows it again as "Alta nueva" with "Ya estaba publicada, la despublicaste", its pending edit waits until it is published again, and approving it again gives it a new link.
- A new link (`src/core/review/new-link.ts`): the form carries the moment the card's link was generated, never the link, and the action calls `issueManagementLink` only while the card is published and its link is still that one, with the row locked, so the old link answers 404 at once and sending the form again issues no other link ("Este enlace ya lo habías cambiado. …"). The answer to that POST is the confirmation, "Listo, el enlace anterior ya no sirve.", with "Mandarle el enlace por WhatsApp", the other screen that ever shows a link, never redirected. No entry of the audit log. Without `SITE_URL` nothing is issued.
- The permanent deletion (`src/core/review/deletion.ts`): typing BORRAR, whatever its case. The photos go first, the card's and the new photos of its edits, from the bucket and from the media hostname's cache (see [Photos](#photos)); then, in one transaction, the card's row, which takes its trades, reports, edits and link with it, and the entry of the audit log (`delete` and the status it had), which outlives the card. The answer is a 303 to `/admin/borrado`. When the photo store cannot be reached, nothing is deleted and the screen says so; deleting a card that no longer exists says "Esta ficha ya no existe."

The audit log that those actions write is read at `/admin/bitacora` ([admin-review](docs/specs/admin-review.md), "The panel shows the audit log, read-only (v2)"; `src/core/review/audit-log.ts`): newest first, 25 a page, with the locality filter when there are two or more, each row with the moment in its locality's time zone, the actor (the Access email, or "Trabajo programado" for a purge), the action and the previous status in Spanish, and the card —its identifier as a link to its detail while it exists and the user may open a card's detail in the entry's locality, and only its identifier, marked "Ficha borrada" once it was deleted, never a dead link and never a field of it. It is read-only, needs `audit_log.view` in the entries' localities (a user who holds it nowhere gets the 403), and the queue and the permission-based panel home link to it as "Ver la bitácora", so a user whose only permission is `audit_log.view` lands on a home that leads to it; the detail of a card shows a "Bitácora de esta ficha" section with its own entries to a user who may read it. The `edit_contact` entries of the admin's edits of contact data (the editor at `/admin/registros/<id>/editar`) render with their Spanish label.

When the owner resubmits a rejected card, the resubmission keeps that rejection as the card's previous one (`previous_rejected_at`, `previous_rejection_reason`), so the queue labels the card "Reenvío" and its detail says why it was rejected before. The zones screen ([admin-review](docs/specs/admin-review.md), "The admin can hide and rename the zones of a locality (v2)" and "The admin can add a zone to a locality (v2)"; `src/core/zones/`) writes through the actions `admin.setZoneVisibility`, `admin.renameZone` and `admin.addZone`: hiding stops the registration and the edit from offering a zone, renaming never changes its slug, and a new zone, which needs a postal code of five digits, takes its slug from its name, refused when another zone of the locality has it, when it makes a URL of the locality read in two ways (the check of [Categories and trades](#categories-and-trades), run before saving) or when two zones would be shown with the same name. None of them writes to the audit log. With two or more active localities the queue and the list offer "Filtrar por municipio" (`?localidad=<INEGI code>`). The panel shows any photo it reviews, a card in review included, from the media hostname at the address of its key (`panelPhoto`, `src/lib/media.ts`); only the panel names such a key.

To run the scheduled handler while `vp run dev` is running:

```sh
curl "http://localhost:4321/cdn-cgi/local/scheduled?cron=0+*+*+*+*"
```

The hourly job (`src/scheduled.ts`, [ADR 0013](docs/adr/0013-scheduled-jobs-hourly-cron.md)) runs every task at the time it was scheduled for and logs what each did, as counts; a task that fails is logged by its name and the kind of failure, the others still run, and the run fails. Its tasks today are the daily registrations alert (see [Operations](#daily-registrations-alert)), the retry of the purges of deleted photos from the media hostname's cache (see [Operations](#purge-of-deleted-photos)), which does nothing locally, the retention purges (see [Operations](#retention-purges)), the orphan-photo sweep (see [Operations](#orphan-photo-sweep)) and the daily admin email (see [Operations](#daily-admin-email)).

No secret is needed locally. Without `RESEND_API_KEY`, the daily-email task builds a counts-only preview and does not send or claim its day. The local Worker purges nothing from any cache, so `MEDIA_ZONE_ID` and `MEDIA_CACHE_PURGE_TOKEN` stay unset (the tests and the end-to-end preview set them empty, and Wrangler warns about them in `vp run dev`). Wrangler also warns that `TURNSTILE_SECRET_KEY` is missing unless a `.dev.vars` file (ignored by git) sets it; without it the local Worker emulates Cloudflare's always-pass test secret, without network (see [Registration](#registration)), and the tests set that same secret. To see the form refused, write in `.dev.vars` the test secret that fails every token (`3x0000000000000000000000000000000AA` answers as if the token were already spent):

```sh
TURNSTILE_SECRET_KEY=2x0000000000000000000000000000000AA
```

### Public URLs

Every public page of a locality lives under `/{estado}/{municipio}/`, in `src/pages/[state]/[municipality]/` ([ADR 0007](docs/adr/0007-single-host-urls-with-state-and-municipality.md)). Before the page runs, the middleware (`src/lib/locality.ts`) resolves the active locality through the cached `HYPERDRIVE`, one small query that Hyperdrive answers from its cache, and hands it to the page as `Astro.locals.locality` (`requireLocality`). An unknown state or municipality, one under another state, or a locality that is not active answers 404 with the site's 404 page. Activating a locality is a data change; no name is written in the code.

Public URLs always carry the state and the municipality: there is no short alias, so `/tizayuca`, like any single segment that is not a page of the site, answers 404.

| Active localities | `/`                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------- |
| None              | The placeholder, 200                                                                         |
| One               | 301 to its home, such as `/hidalgo/tizayuca`, kept by browsers for an hour at most           |
| Two or more       | The list of localities, or a 302 to the one the visitor chose (`locality` cookie), see below |

With two or more active localities (`src/core/locality/root.ts`, `src/components/LocalityList.astro`):

- `/` lists them, each linking to `/?elegir={estado}/{municipio}`. That answer stores the choice in the `locality` cookie, which holds only the municipality slug (`Path=/`, a year, `HttpOnly`, `SameSite=Lax`, `Secure` over HTTPS), and redirects to the home. Later visits to `/` with the cookie redirect there too; a cookie that names no active locality is ignored.
- Those redirects are a 302 with `Cache-Control: no-store`, and the list carries `no-store` too: what `/` answers depends on each visitor's cookie and location, so no browser or cache may keep it. The 301 of a single locality is the only redirect browsers keep.
- The footer of every page of a locality links to `/?cambiar` ("Cambiar de municipio"), the list even for a visitor who chose. `othersActive`, read with the locality by the middleware, tells it whether another locality is active.
- The root never redirects by the visitor's location. The list highlights, as "Te queda más cerca", the active locality whose municipal seat is nearest to the approximate location Cloudflare attaches to the request (`request.cf`, `src/core/locality/nearest.ts`); the location is used for that answer only. A locality without seat coordinates is listed but never highlighted.

Internal links are built with `localityPath` (`src/core/locality/paths.ts`) and absolute URLs, such as canonicals and share previews, with `absoluteUrl` (`src/lib/site-url.ts`) from `SITE_URL`; outside `local`, without an https `SITE_URL` the pages leave them out. `test/scripts/internal-links.test.ts` fails on a link written in the code that names no page, and `test/e2e/internal-links.spec.ts` follows every link and form of the rendered site. The end-to-end tests migrate and seed `DATABASE_URL`, or the development database when it is unset, so Tizayuca is their only active locality. After them, the `phone, two localities` project of `playwright.config.ts` adds a fictitious second locality (`test/e2e/two-localities/`), tests the list, the cookie and the link to change municipality, crawls the site again and removes it. `astro preview` gives every request the approximate location of the machine; a request with Miniflare's `MF-CF-Blob` header (JSON of the `cf` object) is placed elsewhere.

### Home of a locality

The home of each active locality is `/{estado}/{municipio}` (`src/pages/[state]/[municipality]/index.astro`), rendered inside the layout by `src/components/LocalityHome.astro`. It reads the 8 categories through the cached `HYPERDRIVE` (`catalogueCategories`) and shows, in this order:

- "¿Qué necesitas en {municipio}?", its only `h1`, and "Encuentra negocios y servicios de aquí cerquita y contáctalos directo por WhatsApp.".
- The search box, empty (`src/components/SearchBox.astro`): a GET form to the results page of the locality (see [Search](#search)).
- "Busca por categoría" and the 8 categories as large buttons (`src/components/CategoryGrid.astro`, the same ones the results page offers), each leading to its listing.
- "Deporte en {municipio}", at the level of the categories, which highlights the category "Clubes y escuelas deportivas" (`SPORTS_CATEGORY_SLUG`, `src/core/catalogue/categories.ts`): its phrase and "Ver clubes y escuelas deportivas", a secondary button to that category's listing, the same page its button leads to.
- "¿Tienes un negocio en {municipio}?", at the same level, with "Registra tu negocio gratis", the primary action, to the registration page of the locality (see [Registration](#registration)).

Every name comes from the locality record. The home keeps the site's title and description in the locality, declares its own path as canonical and is in the sitemap. With no active locality, `/` keeps the notice that the directory is coming (`src/components/ComingSoon.astro`).

### Business cards

Each published business has its card at `/{estado}/{municipio}/negocio/<slug>-<id>` (`src/pages/[state]/[municipality]/negocio/[card].astro`): the identifier is the ten characters after the last hyphen, and the slug is the current name of the business (`cardPath`, `src/core/business/card-path.ts`). The page reads only a published card of its locality, through the cached `HYPERDRIVE` (`src/core/business/card.ts`), and never reads pending edits. A segment without an identifier, an unknown identifier, a card of another locality and one in review, rejected or deleted all answer the same 404. A published card asked for with another readable part (an earlier name, the identifier alone) answers a 301 to its current URL, which browsers keep for an hour at most, because a business can be renamed again.

- The card (`src/components/BusinessCard.astro`) shows what the business registered and nothing it left blank: the name as its only `h1`, the "Negocio verificado" seal, "A domicilio", the zone, what it offers, its address or references, its opening hours, its trades with their curated phrases (`src/core/catalogue/trade-phrases.ts`) and the contact buttons. "Enviar WhatsApp" opens the conversation with the message "Hola, te vi en enmirumbo. ¿Me das informes?"; "Llamar", "Cómo llegar" (Google Maps with the reference, the zone and the locality from its record) and "Ver su página (<dominio>)" appear only with their data (`src/core/business/contact.ts`). A landline that is not a number of ten digits is shown as text, with no call link.
- Its title, description, canonical URL and share preview come from the layout; its description hides any number written in "¿Qué ofreces?". Its Schema.org `LocalBusiness` block (`src/core/seo/card.ts`, `src/components/JsonLd.astro`) declares the name, the URL, the catalogue zone inside an address of the locality, the category and the trades, never the address, the numbers or the opening hours.
- Each trade links to its trade page in the card's locality (`src/components/CardTrades.astro`). The card is published, so that page always lists it and is never an empty one.
- After the contact block and apart from it, as small muted links (`src/components/CardSecondaryLinks.astro`): "Reportar este negocio", to the card's report form (see [Reports](#reports)), and "¿Es tu negocio?" with "Perdí mi enlace", which opens WhatsApp to the contact WhatsApp of the card's locality, read from its record, with the message "Hola, soy de «<nombre>» en enmirumbo y perdí el enlace para editar mi ficha. Les escribo desde el número que registré, ¿me lo pueden pasar?" (`lostLinkLink`). A contact WhatsApp that is not ten digits hides that block.
- The listing card (`src/components/ListingCard.astro`, from a `ListingBusiness`, `src/core/business/listing.ts`) is the one card of the listings and the search results: its photo or, without one, the placeholder with the emoji of the category (`src/core/catalogue/category-emoji.ts`), the name as an `h2` linked to the card, the zone, "A domicilio" and a green WhatsApp button with the same message, measured as `whatsapp-listing`. A page passes it its `analytics` (`pageAnalytics`), and the list marks its first card as `firstRow`, the only one whose photo loads at once.
- A card with a photo shows it above its name, shares it as its preview and names it in its Schema.org block; a card without one shows no gap. See [Photos](#photos).

### Search

The results page of a locality is `/{estado}/{municipio}/buscar?q=<query>` (`src/pages/[state]/[municipality]/buscar.astro`), where the search box of the home and of the page itself submits: a GET form that works without JavaScript (`src/components/SearchBox.astro`). The page decides one of four states (`src/core/search/state.ts`) and `src/components/SearchPage.astro` renders it:

| State      | When                                                                   | What it shows                                                                                                                        |
| ---------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Empty      | Nothing searchable is left of the query (`searchTerms`): no query runs | "¿Qué estás buscando?", "Escribe qué necesitas y te decimos quién lo hace en {municipio}.", the empty box and the 8 categories       |
| Results    | The search found published businesses                                  | `Resultados para "…"`, the box with the query, listing cards 20 at a time and "Ver más" to the next page                             |
| No results | The search found nothing                                               | `No encontramos negocios para "…".`, "Prueba con otra palabra o elige una categoría:" and the 8 categories; Umami tags the page view |
| Over quota | The address made more than 100 searches in 10 minutes: no query runs   | A 429 with `Retry-After` and `Cache-Control: no-store`, "Recibimos muchas búsquedas desde aquí. Espera un rato y vuelve a intentar." |

- The search (`src/core/search/`) reads through the cached `HYPERDRIVE`. The page shows what was typed cut to 80 characters and without invisible characters (`displayedQuery`), and Astro escapes it. Its title is static, `Buscar en {municipio}`, so the query never leaves through the title, and it declares `noindex, follow` and no canonical (`BaseLayout`'s `noindex`). The category buttons are `src/components/CategoryGrid.astro`, with the categories in catalogue order (`catalogueCategories`).
- Lists of businesses show `PAGE_SIZE` (20) at a time (`src/core/pagination.ts`): page 1 has no `pagina`, a later page is `?pagina=2` and so on, reached from "Ver más" (`src/components/MoreLink.astro`). A `pagina` that is not an integer above 1 written without leading zeros answers 404, and so does a later page with no rows. Each page reads one row more than it shows to know whether a next page exists.

#### Per-IP quotas

The search, the reports, the registration and the edit of a card have per-IP quotas ([ADR 0012](docs/adr/0012-abuse-controls-quotas-and-turnstile.md)): 100 searches in a window of 10 minutes that starts with an address's first search, of which only a request that runs the query counts; 3 reports in an hour, of which only a submission that would save a report counts; 3 registrations in an hour, of which only a submission that passed the trap field and every field counts; and 3 edits in an hour, likewise. A page or an action asks with `takeQuota(env, request.headers, "<purpose>")` (`src/lib/quota/quota.ts`), the purpose written as a literal; the purposes and their limits are `QUOTAS` (`src/core/quota/quotas.ts`), a fixed list where the SMS will add its own, each counting apart.

The counters live in the `QuotaCounter` Durable Object (`src/lib/quota/counter.ts`, binding `QUOTA_COUNTER`, declared with SQLite storage in `exports` at the top level and in each environment of `wrangler.jsonc`): one single instance for every purpose, named `QUOTA_COUNTER_NAME`, with the purpose in the code of each counter. To keep the privacy notice true, nothing about an address is ever stored: the object turns the address (`CF-Connecting-IP`, an IPv6 address by its /64) into an HMAC with a key it generates in its memory and never exports, counts in memory, and a timer deletes each counter when its window ends, which also keeps the object in memory until then. A restart forgets every counter, so a quota can only count less, never block more. When the object does not answer, the request goes on. Locally Miniflare gives every request a loopback address, which is not counted, so development and the end-to-end tests are never held back; a test of a quota sends an address of its own, from the ranges reserved for documentation, in `CF-Connecting-IP`. The quotas need no secret.

The counter cannot run up a bill (ADR 0012, amended on 2026-10-15). A Durable Object is billed for the time it stays in memory unable to hibernate, and its timer keeps it from hibernating, so the counter keeps to rules that `AGENTS.md` lists and `test/scripts/quota-guardrails.test.ts` (on the source and `wrangler.jsonc`) and `test/worker/quota.test.ts` (on the running object) check: one instance, never one per visitor, address, user or purpose; nothing in its storage and no alarm; one timer, which exists only while a counter exists, is set at most `MAX_TIMER_MS` (10 minutes) ahead and is not set again once no counter remains; and `preview_urls` off everywhere. So at most one object is ever awake: about 11,000 GB-s a day, under the 13,000 of Workers Free, and about 332,000 GB-s in a month of 30 days, inside the 400,000 that Workers Paid includes. Beyond the million requests a month Workers Paid includes, each million costs 0.15 USD.

### Reports

Each published card has a report form at `/{estado}/{municipio}/negocio/<slug>-<id>/reportar` (`src/pages/[state]/[municipality]/negocio/[card]/reportar.astro`, rendered by `src/components/ReportPage.astro` and `ReportForm.astro`): "¿Qué pasa?" with four reasons and none chosen, an optional comment of up to 300 characters and "Enviar reporte". It asks nothing about the resident, never sets a cookie and works without JavaScript.

- The form posts to its own address with the Astro Action `report` (`src/actions/index.ts`), which Astro runs before the page. The action takes the card from the page's address (`reportTarget`, `src/lib/report.ts`), never from a field, and refuses to run from any other page or at `/_actions/report`. The core decides (`submitReport`, `src/core/report/submit.ts`): the trap field (`src/core/forms/honeypot.ts`, `src/components/HoneypotField.astro`), trimmed; the reason and the comment (`src/core/report/submission.ts`); a published card of the locality; the `report` quota (3 an hour per address); and the report, saved through `HYPERDRIVE_FRESH` unless the card already has 10 unattended ones (`saveReport`, `src/core/report/save.ts`).
- No race window: the counter checks and takes the quota in one step, and every report of a card waits for a transaction-level advisory lock on that card (`pg_advisory_xact_lock(1, hashtext(<id>))`), after which one statement decides the cap and inserts.
- A received report (saved, past the cap or caught by the trap, which look the same) answers a 303 to `/{estado}/{municipio}/reportar/gracias?negocio=<id>`, which says "¡Gracias por avisarnos! Vamos a revisar este negocio." and links back to the card. An error renders the form again in the answer to the same submission, with the chosen reason and the comment from that submission, and the status of the error: 400 for the reason or the comment, 429 over the quota, 500 when it could not be saved. A card that cannot be reported answers the same 404 as one that does not exist.
- Both pages are `noindex, follow`, out of the sitemap and disallowed by `robots.txt`. A report changes nothing public, and nothing about its sender is stored or logged: the table has no column for it. The admin attends them from the detail of the card (see [Admin panel](#admin-panel)).

### Registration

Each active locality has its registration form at `/{estado}/{municipio}/registro` (`src/pages/[state]/[municipality]/registro.astro`, rendered by `src/components/RegistrationPage.astro`, `RegistrationForm.astro` and `ConsentBlock.astro`): one screen, no account, "Registra tu negocio gratis" as its `h1`. The page is indexable, with its own canonical, and in the sitemap. It reads the categories and the visible zones of the locality through the cached `HYPERDRIVE` (`registrationCatalogue`, `src/core/registration/catalogue.ts`).

- The fields: "¿Cómo se llama tu negocio?", "¿A qué se dedica?" (the 8 categories, sent by slug), "Tu WhatsApp (10 dígitos)", "Código postal", "¿En qué colonia estás?" and the consent checkbox are required; "¿Qué ofreces? (opcional)", "¿Haces entregas o vas a domicilio? (opcional)", "Teléfono fijo (opcional)", "Dirección o referencias (opcional)", "Horario (opcional)", "Link de tu Facebook (opcional)" and "Foto de tu negocio (opcional)" are optional (see [Photos](#photos) for the photo). The example inside "¿Qué ofreces?" follows the category (`src/core/registration/examples.ts`).
- The postal code (five digits) comes first, then the zone: a select of the visible zones of the locality, by display name, one `optgroup` per postal code ("C.P. 43808"), in the order of the codes, ending with "Mi colonia no aparece", and after it the field "Si tu colonia no aparece, escribe cómo se llama" (`postalCodeGroups`, `src/core/registration/zone.ts`). With JavaScript, the form's script keeps only the group of the postal code typed once it has five digits, says so when no zone has it, and shows the field for the name only with "Mi colonia no aparece" chosen; without it, every group and the field are shown. The select sends the zone's slug: the server takes only a zone the form offers, of the postal code typed (`chooseZone`), and with "Mi colonia no aparece" saves the name as written as the free text of "Otra", for the admin to normalize, with any five digits as the postal code. The postal code is stored with the card and with a pending edit (`postal_code`), shown in the panel and on no public page.
- The consent block shows the simplified notice with the municipality, "Lee el aviso de privacidad completo", "Estás aceptando la versión <n> del aviso de privacidad." and the checkbox, all read from `src/core/legal/`. The form carries `NOTICE_VERSION` in the hidden field `noticeVersion`: a submission with any other version is the error "El aviso de privacidad cambió mientras llenabas esto…". The record saved is always the server's: `consentedToNoticeAt` (the moment of the insert, the same as `registered_at`) and `consentedToNoticeVersion` (`NOTICE_VERSION`).
- The form posts to its own address with the Astro Action `register` (`src/actions/index.ts`), which refuses to run from any other page or at `/_actions/register` (`registrationLocality`, `src/lib/registration.ts`). The core decides (`submitRegistration`, `src/core/registration/submit.ts`): the trap field; Turnstile, unless its switch is off; every field (`validateRegistration`, `src/core/registration/submission.ts`), with the spec's literal messages and limits, where the photo is only weighed; the `registration` quota (3 an hour per address); the photo, opened only now (`storePhoto`, `src/core/photos/upload.ts`); and the registration, saved through `HYPERDRIVE_FRESH` (`saveRegistration`, `src/core/registration/save.ts`).
- The form leaves every check to the server (`novalidate`): each error comes back next to its field, the first field with one takes the focus (`autofocus`), and what was written comes back from the same submission, bounded to each field's limit, except the consent. The answer carries the status of the error (400 for the fields, a photo too large or unreadable among them; 403 when Turnstile refused it; 413 for a body over the 10 MiB the actions read; 429 over the quota; 500 when it could not be saved; 502 when Images could not process the photo; 503 when the server is busy with other photos), `Cache-Control: no-store` and no cookie. Its own script, bundled as a file, changes the example of "¿Qué ofreces?", narrows the zone select by the postal code and shows "Enviando..." on the disabled button.
- Turnstile ([ADR 0012](docs/adr/0012-abuse-controls-quotas-and-turnstile.md)), in managed mode, while its switch is on (see [Operations](#turnstiles-switch)). The page reads the switch through `HYPERDRIVE` and renders `src/components/TurnstileWidget.astro` before the submit button, with the environment's `TURNSTILE_SITE_KEY` and the action `registration`; the widget's bundled script loads Cloudflare's `api.js` and enables the button, which the page renders disabled, once the widget has a token. Without JavaScript the button stays disabled and a `<noscript>` above the fields says "Para registrar tu negocio, activa JavaScript en tu navegador. Lo usamos para comprobar que eres una persona." The action reads the switch through `HYPERDRIVE_FRESH` and checks the token with siteverify (`checkTurnstile`, `src/core/turnstile/check.ts`; `verifyTurnstileToken`, `src/core/turnstile/verify.ts`; `turnstileVerifier`, `src/lib/turnstile.ts`): the secret and the token only, never the visitor's address, a timeout of 3 seconds and no retry. Without a valid token (missing, expired, spent, of another form, or Cloudflare not answering) nothing is saved, no quota is spent, and the form comes back, 403, with "No pudimos comprobar que eres una persona. Vuelve a intentarlo." With the switch off there is no widget, the form submits and validates without JavaScript, and the trap field and the quota keep working. The edit form renders the same widget and calls the same check with its own action; the report form and the search have no Turnstile.
- Test keys: locally `TURNSTILE_SITE_KEY` is Cloudflare's always-pass test site key, whose widget gives the dummy token `XXXX.DUMMY.TOKEN.XXXX`, and with no `TURNSTILE_SECRET_KEY`, or a test one, the local Worker (`ENVIRONMENT` `local`) answers as siteverify would, without network. Anywhere else a test secret, or none, refuses every token and is logged once, a real secret never accepts the dummy token, a test site key renders no widget, and the deploy refuses any site key that is not a real one. The end-to-end tests answer every request to `challenges.cloudflare.com` with a local stand-in of `api.js` (`test/e2e/turnstile.ts`, `test/e2e/turnstile-fake.js`). To check Cloudflare's real script under the site's content security policy, which needs the network: `E2E_TURNSTILE_REAL=1 vp run e2e --project "phone, real Turnstile"` (`test/e2e/turnstile-real.spec.ts`).
- A new number in the locality creates the business in `in_review`, origin `organic`, with no trades, no publication date, no management link and no photo, with an identifier from `newBusinessId()`; the database derives its search text. A number whose card is in review or published is told "Este número ya tiene una ficha registrada…" next to the WhatsApp, and nothing changes (`INSERT … ON CONFLICT DO NOTHING`, so a race between two submissions is a duplicate, never an error). A number whose card was rejected is a resubmission: that card takes the new data, goes back to `in_review` with its rejection trace cleared (and kept as its previous rejection, which the panel shows) and its wait restarted, keeps its consent record (with the re-acceptance noted when the notice in force is later), its origin, its trades, its management link and its publication date, and the owner sees the usual thank-you page. Its photo is replaced by a new one, removed with "Dejar mi ficha sin foto", or kept when neither comes; the objects of a photo the card no longer names are deleted after the save.
- A received registration (new, resubmitted or caught by the trap) answers a 303 to `/{estado}/{municipio}/registro/gracias`, which says "¡Gracias! Tu negocio está en revisión. Te contactaremos por WhatsApp para confirmar tus datos antes de publicarlo." and links back to the home; it is `noindex, follow`, out of the sitemap and disallowed by `robots.txt`.
- The daily registrations alert, a task of the hourly job, tells the admin when a locality receives more registrations in one of its days than its threshold (see [Operations](#daily-registrations-alert)).
- The registration has no measurement event: its funnel is the page views of the form and of its thank-you page (see [Measurement](#measurement)), so the form, its button and the thank-you page carry no event attribute and no script to measure.
- The review of a registration, approving or rejecting it, is the panel's (see [Admin panel](#admin-panel)).

### Edit mode

The management link of a published card opens the registration form prefilled with the card, to send changes that wait for the admin's review while the card stays as it is ([business-registration](docs/specs/business-registration.md), the edit requirements).

- The link is `/{estado}/{municipio}/editar/<token>` (`editPath`, `src/core/edit/paths.ts`). The token is 32 random bytes in base64url (43 characters); the business keeps only its SHA-256 fingerprint and the moment it was generated (`src/core/management-link/token.ts`). `issueManagementLink` (`src/core/management-link/link.ts`) gives a published card a new link, replacing the previous one, and returns the token once; only the panel calls it (on approving, `src/core/review/approval.ts`; "Generar un enlace nuevo" arrives with F3), and no page, other action, script, seed or SQL of the repository issues a link (`test/scripts/management-link-guard.test.ts`). The tests issue theirs through it (`test/e2e/edit.spec.ts` opens the edit mode of the preview with links it issues so). A token is never written to a file or a log.
- `resolveManagementLink` looks a token up by its fingerprint, always, in one query for a published card of the page's locality, and compares the fingerprints in constant time. Every address under `/{estado}/{municipio}/editar/` that opens no card (an invented, altered, regenerated or unpublished token, another locality's, no token) answers the same 404.
- Every response at `/{estado}/{municipio}/editar/` and below carries `Referrer-Policy: strict-origin`, `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` (`src/lib/edit-mode.ts`, applied by `src/worker.ts`), and its pages declare the referrer policy and `noindex, nofollow` in the layout, by where they live; it is never measured, and `robots.txt` never names it.
- The page (`src/pages/[state]/[municipality]/editar/[token].astro`, rendered by `src/components/EditPage.astro` and `RegistrationForm.astro` with `mode="edit"`) reads everything through `HYPERDRIVE_FRESH` (`editForm`, `src/core/edit/card.ts`): "Edita tu ficha", the same fields, the note on the privacy notice in place of the consent block (`src/components/PrivacyNote.astro`) and "Enviar cambios". It is prefilled with the edit waiting for review, under the warning "Ojo: ya tienes cambios esperando revisión…", or with the card as it is published; a zone "Otra" shows its free text.
- The form posts to its own address with the Astro Action `edit` (`src/actions/index.ts`, `editTarget` in `src/lib/edit.ts`), which takes the locality and the token from the address. The core (`submitEdit`, `src/core/edit/submit.ts`) decides: the token; the trap field; Turnstile with the action `edit`; every field, with the registration's rules and messages (`validateEdit`); the `edit` quota (3 an hour per address); the photo; and the pending edit (`savePendingEdit`, `src/core/edit/save.ts`), one transaction that locks the card, refuses a WhatsApp another card of the locality has ("Ese número ya está en otra ficha del directorio."), supersedes the edit waiting and saves the new one. Nothing of the card changes.
- A received edit (saved, or caught by the trap) answers a 303 to `/{estado}/{municipio}/editar/gracias`, which carries no token. An error renders the form again from the same submission, with the registration's statuses (and 404 when the link opens nothing).
- The edit may change the photo: a new one is stored under a new key that the pending edit names (`photo_change` `replace`, `new_photo_key`), "Dejar mi ficha sin foto" asks to remove it (`remove`), and neither keeps the photo as it stands: the new photo of the edit waiting, which the newer edit takes over (the form says "La foto nueva que nos mandaste se queda, a menos que elijas otra."), or else the card's (`keep`). One edit names a photo at a time: a superseded edit gives its key up, and a photo no newer edit took over is deleted after the save. The card's photo changes only when the admin applies the edit, and discarding an edit deletes its new photo (see [Admin panel](#admin-panel)). When Images fails, the edit says "No pudimos procesar tu foto. Intenta con otra o envía tus cambios sin cambiar la foto."
- Without JavaScript, while Turnstile is on, the page says "Para editar tu ficha, activa JavaScript en tu navegador. Lo usamos para comprobar que eres una persona." and the button stays disabled; with the switch off it works without JavaScript.
- No code of the site logs a token, whole or in part, or its fingerprint: failures are logged by their kind. Cloudflare's Workers Logs, which would keep the URL of each request, are off (see [Deployment](#deployment)).

### Legal pages

The privacy notice (`/aviso-de-privacidad`) and the terms (`/terminos`) live at the site root and belong to no locality, so they name no locality served by the directory; every page links to them from the footer. Their texts are data in `src/core/legal/`, the verbatim blocks of [the legal-pages spec](docs/specs/legal-pages.md), and `src/components/LegalDocument.astro` only renders them. Both pages are prerendered when the site is built (`export const prerender = true`) and written as `aviso-de-privacidad.html` and `terminos.html` (`build.format: "file"`), which Cloudflare serves as static assets at their address without a trailing slash, without running the Worker. They never read the database: the build of a deployed environment gives its Hyperdrive bindings an address where nothing answers (`astro.config.mjs`), so a prerendered page that tried would fail the build.

The notice has a version, `NOTICE_VERSION` in `src/core/legal/version.ts`, the only place it is written: the page shows it ("Versión 3 · Última actualización: …"), and the seed and the registration form read it from there. The version identifies three pieces, the full notice, the simplified notice of the form and the literal of its consent checkbox, including the historical draft mark and its removal in version 3. `test/scripts/notice-version.test.ts` fingerprints them with SHA-256 and fails when their text changes without a new version:

- The fingerprint covers what a person reads, as data (`versionedNoticeContent`): every heading, paragraph, list item and link with its destination, in order, with whitespace collapsed. Reformatting the code or changing the markup or the styles does not change it; changing a word, the order of the blocks or a link does. `test/astro/legal-pages.test.ts` checks that each page publishes exactly that content, and `test/scripts/legal-texts.test.ts` that the modules match the spec's verbatim blocks.
- To change the notice, change the spec's block and `src/core/legal/` together, raise `NOTICE_VERSION` and add a row to `FINGERPRINTS` in the guard with the fingerprint its failure prints. Never edit the row of a published version: it is the evidence of the text the consent records that cite it were given against. Changing the project contact data also changes the notice. The terms are not versioned.
- The professionally reviewed texts are published with completed project contact data and the date, shared through `src/core/legal/placeholders.ts`. `PENDING_PLACEHOLDERS` is empty and neither page shows a draft mark. `OPERATIONAL_PENDING_ITEMS` records only unmet system commitments, currently enforcement of the terms' five-year photo and text license between updates; manual duties are listed under Operations.

Dev and stage keep the legal pages out of search engines; production and local leave them indexable. The Worker never sees a static asset, so after each build `src/integrations/static-headers.ts` reads the target environment (`dist/server/wrangler.json`) and writes `dist/client/_headers`, which Cloudflare applies only to static assets: security headers in every environment (see [Security headers](#security-headers)) and `X-Robots-Tag: noindex` when `blocksIndexing` (`src/lib/robots.ts`) blocks indexing. Unknown or missing environments fail closed. Production and local builds add no noindex rule, and the pages themselves declare no noindex.

### Listings

One route, `src/pages/[state]/[municipality]/[segment].astro`, serves the pages of a locality that are one catalogue slug: the listing of a category (`/hidalgo/tizayuca/servicios-del-hogar`), the page of a trade (`/hidalgo/tizayuca/plomeria`) and the page of a trade in a zone (`/hidalgo/tizayuca/plomeria-haciendas-de-tizayuca`). Astro prefers the site's static routes (`negocio/…`, and `buscar`, `registro`… as they land), whose first segments are `RESERVED_SEGMENTS`. `src/core/business/listing-page.ts` decides everything, through the cached `HYPERDRIVE`:

- The segment is read with `readSegment` (`src/core/catalogue/root-urls.ts`, `src/core/catalogue/pages.ts`): first a category, then a trade, then a trade and a zone of the locality, only when it reads as exactly one pair. Anything else, and a segment that is not a slug (capitals, accents), answers the site's 404.
- Only published cards of the locality, most recently published first, then by name (`src/core/business/listing.ts`), as listing cards (`src/components/BusinessList.astro`), with the heading, title and description of `src/core/seo/listing.ts`. A trade page heads with the trade's curated phrase, and a zone whose name already says the locality's is not followed by it ("Plomería en Haciendas de Tizayuca").
- The zone navigation (`src/components/ZoneNav.astro`) offers, in catalogue order, only the zones with published cards of the page: on a category listing each is the listing with `?colonia=<zona>`, whose canonical is the listing without it; on a trade page each is its trade and zone page. A `colonia` that is not a zone of the locality is ignored.
- A zone is shown with its display name, from `zoneDisplayNames` (`src/core/catalogue/zone-names.ts`): its name, followed by its settlement type in sentence case when another zone of the locality, hidden ones included, or the locality itself has the same name, ignoring case and accents ("El Carmen (Fraccionamiento)", "Tizayuca (Zona industrial)"). It is decided from the data, so no name is listed in the code, and slugs never change. A page reads the names with `localityZoneNames` (`src/core/catalogue/pages.ts`) and applies them with `withZoneName`: the listing cards, the zone navigation, a trade and zone page's texts and the card page.
- A trade or trade and zone page without published cards answers 200 with its empty state, `<meta name="robots" content="noindex, follow">` and no canonical (`noindex` of `BaseLayout`), and nothing links to it. The empty states of a category, a trade and a trade in a zone offer "Registra tu negocio gratis", the primary action, to the registration page of the locality; a category filtered by a zone offers "Ver todas las colonias" alone.
- 20 cards a page (`PAGE_SIZE`, `src/core/pagination.ts`): page n is `?pagina=n` from 2 on, "Ver más" (`src/components/MoreLink.astro`) leads to the next, and any other `pagina` or a page past the last answers 404. Each page after the first is its own canonical, with its `pagina`; the sitemap lists only the first.

### Search engines and share previews

| Environment    | `/robots.txt`                                                                                                                                                 | `X-Robots-Tag`                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `local`        | Open: disallows `/admin` and, under each active locality, `/buscar`, `/negocio/*/reportar`, `/reportar/gracias` and `/registro/gracias`; names `/sitemap.xml` | none                                           |
| `dev`, `stage` | Closed (`Disallow: /`)                                                                                                                                        | `noindex`                                      |
| `prod`         | Open, with `/admin` and active-locality exclusions and the absolute sitemap URL                                                                               | None globally; page-specific exclusions remain |

- `/robots.txt` (`src/pages/robots.txt.ts`, `src/lib/robots.ts`) reads the active localities only when it is open. The exclusions of a locality are `LOCALITY_DISALLOW`; the edit mode is never named.
- `/sitemap.xml` (`src/pages/sitemap.xml.ts`, `src/core/seo/sitemap.ts`) is generated from the database on every request, through the cached `HYPERDRIVE`, with absolute URLs from `SITE_URL`. Today it lists, for every active locality, its home, its registration page, the listings of the 8 categories, even when empty, the trade pages and trade and zone pages with at least one published card, and the published cards, each at its current URL with its publication date; and the two legal pages. A list appears by its first page only. Each indexable page of a locality adds its kind to `LOCALITY_PAGES` when it lands; nothing else lists pages. In a deployed environment without a usable `SITE_URL` it is an empty sitemap. `test/e2e/seo.spec.ts` requests every URL it lists and fails on anything but a 200.
- Every page renders inside `BaseLayout`, which writes the title, the description, `og:title`, `og:description` and the share image. A page that may be indexed passes its own path as `canonicalPath`, and the layout declares its absolute canonical URL and `og:url` with `absoluteUrl`; a 404 or the panel passes none. A page that answers but must not be indexed passes `noindex`: the layout writes `<meta name="robots" content="noindex, follow">` and no canonical.
- The share image is one static 1200×630 PNG per locality, `src/assets/share/{estado}/{municipio}.png`, found by the slugs of the locality (`src/lib/share-image.ts`); the build serves it, hashed, under `/_astro/`. A locality without one, and every page outside a locality, shares `src/assets/share/enmirumbo.png`, the wordmark alone. To add a locality's image, add its file; no code changes. A card with a photo shares its photo instead, 1200×900 WebP from the media hostname (see [Photos](#photos)).

The images were redrawn once, on 2026-12-10, for the redesign ([ADR 0022](docs/adr/0022-warm-visual-identity-and-self-hosted-fonts.md)), without any tool kept in the repository: an HTML page of 1200×630 with the design tokens of `src/styles/global.css` (background `background`, a 72px band of `yellow` at the bottom) and Bricolage Grotesque from `@fontsource-variable/bricolage-grotesque`, with the logo (the symbol of the logo kit, 160px, then the wordmark "enmirumbo", weight 800, 132px, letter spacing -0.03em, "mi" in `brand`, the rest in `ink`) centred above the band, and below it, 28px apart, the line "{municipio}, {estado}" in `ink-muted`, weight 600, 56px, read from the locality's record (`drizzle/0003_inegi_catalogue.sql`); the generic image has no second line. Playwright's Chromium (`vp exec playwright install chromium`) rendered it from a local file, so the font loads, with a 1200×630 viewport and a device scale factor of 1, and the screenshot was saved as PNG. A new locality's image follows the same recipe with its own "{municipio}, {estado}".

### Measurement

Umami Cloud measures production only ([ADR 0014](docs/adr/0014-analytics-with-umami-cloud.md)), cookieless and without a banner. The only configuration is `UMAMI_WEBSITE_ID`, the Website ID of the site at Umami Cloud, in `env.prod.vars` of `wrangler.jsonc`: it is not a secret (it travels in every measured page) and changing it takes a release. The production Website ID is configured for the cut-over; the top level, dev and stage stay empty and unmeasured. With a Website ID, every page of production except the panel (`/admin` and below) and the edit mode (`/{estado}/{municipio}/editar/` and below) loads `https://cloud.umami.is/script.js`, deferred, with `data-exclude-search="true"` (`src/lib/analytics.ts`); a value elsewhere, or one that is not a Website ID, loads nothing and is logged once. The content security policy then allows Umami's script and collectors, and only then.

The two events are `ANALYTICS_EVENTS` in `src/lib/analytics.ts`: `whatsapp-listing` and `whatsapp-card` (ADR 0014, amended on 2026-10-15 and on 2026-10-18). An element declares one with `eventAttributes`, which gives the locality (`{estado}/{municipio}`) and the category slug as its only properties, and nothing while the measurement is off. The WhatsApp button of the listing card declares `whatsapp-listing` and "Enviar WhatsApp" on a card `whatsapp-card`, each with the business's own category; the card's other buttons declare no event. The two stay apart because most contacts may start from a listing, while the card's clicks over its views are a metric of their own. A card view is the page view Umami records by itself. The registration is not an event: Umami sends one on a click, and a click on the form's button also counts a submission that comes back with errors. To read its funnel, compare in Umami the page views of `/{estado}/{municipio}/registro/gracias` with those of `/{estado}/{municipio}/registro`; the exact count of registrations is the database's. A search with no results is not an event either: its page view carries the tag `search-no-results` (`ANALYTICS_TAGS`), which `BaseLayout` writes as the `data-tag` of the script when a page passes it as `analyticsTag`. To read it, filter the page views of `/{estado}/{municipio}/buscar` by that tag in Umami and compare them with all the views of that page. Before taking the PRD's metrics as good, check in Umami's panel that bot filtering is on.

## Database

PostgreSQL 18 runs in Docker for development and tests (`compose.yaml`; user, password and database are all `enmirumbo`, port 5432). The first start also creates a second database, `enmirumbo_test`, that `vp test` uses, so tests never touch development data.

```sh
vp run db:up        # start PostgreSQL and wait until it is healthy
vp run db:migrate   # apply the migrations in drizzle/ to the development database
vp run db:seed      # insert the fictitious businesses (safe to run again)
```

| Task                 | What it does                                                                                       |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| `vp run db:up`       | Starts PostgreSQL 18 in Docker.                                                                    |
| `vp run db:down`     | Stops it. Data stays in the `enmirumbo-postgres-data` volume; `docker compose down -v` deletes it. |
| `vp run db:generate` | Generates a migration from `src/core/db/schema/`. Add `--custom --name=<name>` for plain SQL.      |
| `vp run db:migrate`  | Applies the migrations to `DATABASE_URL` (default: the local development database).                |
| `vp run db:seed`     | Inserts the fictitious businesses. See [Fictitious seed](#fictitious-seed).                        |
| `vp run db:check`    | Migration guard: fails on destructive SQL without a marker. `vp run check:all` runs it too.        |

- `DATABASE_URL` is a direct connection string used by Drizzle Kit, the seed and the test setup. A database that is not on this machine must use `sslmode=verify-full`; anything else is refused.
- The Worker reaches the database through two Hyperdrive bindings, both pointing at the local database in `wrangler.jsonc` (`localConnectionString`). Each deployed environment has its own pair (see [Deployment](#deployment)). `HYPERDRIVE` is cached and only for public reads; `HYPERDRIVE_FRESH` is for everything else. `withDb` in `src/core/db/client.ts` opens a client per request and closes it with `ctx.waitUntil`.
- `vp test` applies the migrations to `DATABASE_URL`, or to `enmirumbo_test` when it is unset, then runs the workers tests against that database. CI provides PostgreSQL 18 on `localhost:5432` and sets `DATABASE_URL`.
- Migrations are additive only. A destructive statement (`DROP`, `RENAME`, `ALTER ... TYPE`, `SET NOT NULL`, `TRUNCATE`) is allowed only in a file that carries the line `-- destructive-ok: <reason>`, and lands in its own pull request, one version after the code stopped using the column or table.
- The first migration enables the `pg_trgm` and `unaccent` extensions.
- The search (`src/core/search/`) matches the normalized name and "¿Qué ofreces?" of each business (`name_normalized` and `what_you_offer_normalized`, with trigram indexes) and the names of its trades. The database generates those two columns with the SQL function `search_normalize`, so no code writes them; `normalizeText` (`src/core/search/normalize.ts`) normalizes what a resident types the same way. The public search, like every public page, reads through the cached `HYPERDRIVE`: a change made in the panel can take up to a minute to show.
- The data model lives in `src/core/db/schema/` ([data-model spec](docs/specs/data-model.md)): the states and municipalities of the localities the directory serves, those localities, their zones, the global categories and trades, businesses and their trades, pending edits, reports and the admin audit log. Every relation to a business deletes with it, so a permanent deletion leaves nothing behind; the tests fail when one does not, and when the schema changes without its migration.
- Reference data that every environment needs, production included, ships as data migrations, never as seeds: the permission catalogue and the base roles, the state of Hidalgo and the municipality of Tizayuca (see [INEGI catalogue](#inegi-catalogue)), Tizayuca's locality, inactive (see [Panel users and roles](#panel-users-and-roles)), the coordinates of its municipal seat, its zones from SEPOMEX, and the [categories and trades](#categories-and-trades). `vp run db:migrate` alone leaves a database ready to use; the only seed is the [fictitious one](#fictitious-seed).

### INEGI catalogue

The directory serves only Tizayuca, and the database holds only its reference data: the state of Hidalgo (`13`), the municipality of Tizayuca (`13069`), its locality, the coordinates of its municipal seat and its zones ([ADR 0006](docs/adr/0006-locality-data-model-inegi-sepomex.md), amended on 2026-10-15). Cities are added one at a time, on purpose, each with its reference data in its own data migration. How the data of a new city is prepared is decided when one is needed, so the repository keeps no script for INEGI's or SEPOMEX's catalogues. The migrations are the record of where Tizayuca's data came from; the source files are not kept in the repository.

`drizzle/0003_inegi_catalogue.sql` loaded INEGI's complete catalogues of states and municipalities from the [Catálogo Único de Claves de Áreas Geoestadísticas Estatales, Municipales y Localidades](https://www.inegi.org.mx/app/ageeml/), fecha de corte 2026-06, downloaded on 2026-10-14, with Tizayuca's locality. It is applied in every environment and never changes; `drizzle/0010_tizayuca_only.sql` removes every state and municipality that no locality uses, which leaves Hidalgo and Tizayuca. INEGI's [terms of free use](https://www.inegi.org.mx/inegi/terminos.html) ask for this credit, which the migration carries:

> Fuente: INEGI, Catálogo Único de Claves de Áreas Geoestadísticas Estatales, Municipales y Localidades, fecha de corte 2026-06.

The codes and names are INEGI's, unchanged. The slugs are ours, and INEGI does not endorse this product.

The coordinates of Tizayuca's municipal seat, INEGI's locality `130690001` (Tizayuca), place the locality for the suggestion of the nearest one at the root. `drizzle/0009_tizayuca_coordinates.sql` sets them, written by hand from the record of INEGI's web service of the same catalogue, [`wscatgeo/v2/localidades/13/069/U`](https://gaia.inegi.org.mx/wscatgeo/v2/localidades/13/069/U), periodo 2015-06-01, consulted on 2026-10-14: latitude 19.8410889, longitude -98.9815842, INEGI's decimal degrees unchanged. The complete catalogue of localities ([`catun_localidad.zip`](https://www.inegi.org.mx/contenidos/app/ageeml/catun_localidad.zip), generated on 2025-01-14, SHA-256 `927609ed…`) gives the same point, 19°50´27.920 N, 098°58´53.703 W. The migration carries the credit:

> Fuente: INEGI, Catálogo Único de Claves de Áreas Geoestadísticas Estatales, Municipales y Localidades, servicio web wscatgeo v2, localidad 130690001 (periodo 2015-06-01), consultado el 2026-10-14.

The columns are optional (`localities.latitude` and `localities.longitude`, both or neither, within range); another locality's seat ships with that locality's reference data.

### SEPOMEX zones

The zones of Tizayuca are its 105 settlements (fraccionamientos, colonias, barrios, pueblos, ranchos, unidades habitacionales, a ranchería and a zona industrial) in SEPOMEX's [Catálogo Nacional de Códigos Postales](https://www.correosdemexico.gob.mx/SSLServicios/ConsultaCP/CodigoPostal_Exportar.aspx), which Correos de México publishes for download by state or for the whole country. `drizzle/0006_tizayuca_zones.sql` was written from the file of Hidalgo in TXT format (`Hidalgo.txt`, SHA-256 `f0f804a6c554755de076bac3803d0d5f25a86f7b585241d6f554f57a75b08609`), whose last update the page gives as 2026-10-13, downloaded on 2026-10-14, by a script the repository no longer keeps. The migration cites the source:

> Fuente: Servicio Postal Mexicano (Correos de México), Catálogo Nacional de Códigos Postales, última actualización 2026-10-13.

The names, settlement types and postal codes are SEPOMEX's; the slugs are ours, and SEPOMEX does not endorse this product. Every zone starts visible; the admin hides, renames or adds zones in the panel (`/admin/colonias`), and a zone keeps its slug for good. A zone the admin adds, such as a housing development that SEPOMEX does not list yet, is data of that environment, not of the migrations.

- The migration holds the data; SEPOMEX's file is not kept in the repository. The tests check what it leaves in the database (`test/worker/zones.test.ts`), including the cross-check against the prototype's 21 colonias: 15 are in SEPOMEX with the same name, 5 with another (El Pedregal, Olmos, Tepojaco, Geo Villas, and "Tizayuca" for the Zona Industrial), and Real Toledo is missing.
- Every name is as SEPOMEX writes it, with its spaces trimmed and collapsed and the text garbled by its encoding fixed; settlements whose names differ only in case, accents or spacing are one zone. Four names that SEPOMEX lists with two settlement types, El Carmen, El Chopo, El Manantial and Tizayuca, are two zones each, and their slugs carry the type (`colonia-el-carmen`, `fraccionamiento-el-carmen`, …). The public pages show them, and any zone whose name repeats in its locality or is the locality's, with the type in brackets ("El Carmen (Fraccionamiento)", "Tizayuca (Zona industrial)"); see [Listings](#listings).
- Each zone has its postal code. `drizzle/0016_zone_postal_codes.sql` adds the column (and the postal code of a business and of a pending edit) and sets the postal code (`d_codigo`) of each of the 105 zones, by slug. It was written on 2026-10-18 from the same TXT file of Hidalgo, downloaded again that day: the page now gives its last update as 2026-10-17, and the file has the same SHA-256 as the one above. Every zone of `0006` matched exactly one settlement of the file by its name, its settlement type and its municipality (Tizayuca, Hidalgo, `c_mnpio` `069`), and no settlement of Tizayuca was left over; no script or copy of the file is kept. The tests check all 105 and a few by hand (`test/worker/zones.test.ts`). The migration cites the source with that date:

  > Fuente: Servicio Postal Mexicano (Correos de México), Catálogo Nacional de Códigos Postales, última actualización 2026-10-17.

  A zone the admin adds needs a postal code of five digits; one added before has none, and the registration offers it with any postal code.

- The migrations are applied and never change: zones that SEPOMEX adds later ship in a new data migration. Run `vp test` after writing one: the [URL check](#categories-and-trades) fails when a new zone makes a URL of its locality read in two ways.

### Categories and trades

The 8 categories and the 49 trades are global: every locality shares them. Their names are copy, as the prototype's PRD writes them (§6.1 and Appendix B), and `drizzle/0007_categories_trades.sql` holds them, written by hand because it is a short fixed list with no source file to read. Their slugs follow the slug rule of the states, municipalities and zones ([data-model spec](docs/specs/data-model.md)), which `src/core/catalogue/slug.ts` writes down for the tests and for the zones the admin adds, and never change: a new category or trade ships in a new data migration. `test/worker/catalogues.test.ts` checks every name and slug.

Under `/{estado}/{municipio}/`, one path segment is a category (`servicios-del-hogar`), a trade (`plomeria`) or a trade and a zone joined by a hyphen (`plomeria-haciendas-de-tizayuca`), next to the site's own pages. `rootUrlConflicts` (`src/core/catalogue/root-urls.ts`) lists the segments of a locality that read in more than one way, naming every reading, and `test/worker/root-urls.test.ts` runs it on the migrated database for every locality with zones. The site's own segments are `RESERVED_SEGMENTS`, in the same file: a new page of a locality whose first segment is not a catalogue slug adds it there.

### Fictitious seed

`vp run db:seed` (`src/core/db/seed/`) inserts fourteen fake businesses in Tizayuca: published cards in seven categories (the eighth, "Otro", stays empty) and several zones, one in review and one rejected, with the cases the directory, the search and the panel need. Their names say they are made up, their numbers are of the `771999xxxx` series and their references point nowhere. Two cards of "Salud", the farmacia and the dentista, have a photo, which the seed draws when it runs (see [Photos](#photos)); the rest have none. The command prints that the data is fake.

- It inserts only what is missing and never changes a row that is already there. Each fake business has a fixed identifier; one whose identifier, or whose WhatsApp in Tizayuca, is already taken is left out, and trades are added only to the businesses it inserts. Running it again changes nothing.
- While Tizayuca has no contact WhatsApp, it sets the fake one, `7719990100`, and turns the locality on, so the seeded directory can be seen. A number someone set, and the active flag next to it, are never touched.
- It runs on every deploy to `dev` and `stage`, never on `prod`: with `ENVIRONMENT=prod` it seeds nothing, and against a database that is not on this machine it needs `ENVIRONMENT=dev` or `ENVIRONMENT=stage`.
- Its photos go to the local media bucket, which `vp run dev` and `vp run preview` serve under `/_media/`. With `ENVIRONMENT=dev` or `stage` they go instead to the directory `SEED_MEDIA_DIR`, which the deploy uploads to the media bucket of `dev` and `stage` (`scripts/deploy/upload-seed-media.sh`); without that variable the seed refuses to run there.

## Deployment

Three deployed environments ([ADR 0008](docs/adr/0008-environments-and-deployment-flow.md)), each a Wrangler environment in `wrangler.jsonc` with its own Worker, bindings and variables. The top level of `wrangler.jsonc` is the local Worker, `enmirumbo-local`, which is never deployed.

| Environment | Worker            | URL                         | Deployed by                                         | Database (Neon branch)    | Cron Trigger |
| ----------- | ----------------- | --------------------------- | --------------------------------------------------- | ------------------------- | ------------ |
| `dev`       | `dev-enmirumbo`   | https://dev.enmirumbo.com   | `deploy-dev.yml`, by hand from any branch           | `dev`, reset from `stage` | none         |
| `stage`     | `stage-enmirumbo` | https://stage.enmirumbo.com | `deploy-stage.yml`, on every push to `main`         | `stage`                   | hourly       |
| `prod`      | `enmirumbo`       | https://enmirumbo.com       | `deploy-prod.yml`, on a tag `vX.Y.Z` (with Release) | `prod`                    | hourly       |

Dev and stage (and unknown or missing environments) answer with `X-Robots-Tag: noindex` and a closed `robots.txt`: the Worker adds the header to its responses, and the `_headers` file of the build to the static assets (see [Legal pages](#legal-pages)). Production is open to search engines from the launch, including its sitemap and legal pages. The panel and edit mode remain `noindex, nofollow`; other pages that pass `noindex` to the layout stay excluded. The coming-soon home always declares `noindex, follow` with no canonical, including after rollback; the root locality list remains indexable. All deployed environments use a Custom Domain in the `enmirumbo.com` zone with `workers_dev` off. Production uses the apex; `www.enmirumbo.com` permanently redirects to it through a Cloudflare Redirect Rule managed outside this repository. Version and Preview URLs are off, so `/admin` is reachable only through Access.

Each workflow checks the ref, builds for its environment, checks the generated configuration (a real Turnstile site key and `TURNSTILE_SECRET_KEY` in `secrets.required` among the rest) and the `_headers` file of the static assets, which must give every one of them the security headers, with noindex on dev and stage and no noindex rule on prod (`scripts/deploy/check-build.sh`), checks the catalogue URLs of the target database plus its pending migrations (`scripts/check-catalogue-urls.ts`, which applies them in a transaction and rolls it back, and stops the deploy on a conflict), applies the migrations, seeds (not on `prod`) and uploads the seed's photos (`scripts/deploy/upload-seed-media.sh`), deploys with the project's Wrangler and the Worker secrets (`scripts/deploy/deploy-worker.sh`, see [Secrets](#secrets)) and runs a smoke test (`scripts/deploy/smoke-test.sh`): the home answers 200, following its redirects within https, with the security headers; so does `/aviso-de-privacidad`, a prerendered page served without the Worker. The workflow passes its environment explicitly: dev and stage must send `X-Robots-Tag: noindex` on both pages and close `robots.txt`; prod must send no noindex header on either and serve open robots with the panel exclusion and its absolute sitemap URL. The dev workflow first resets the Neon `dev` branch from `stage` (`scripts/deploy/reset-neon-dev.sh`), so anything stored in dev is lost on each deploy. Each step receives only the secrets it needs from the GitHub Environment of the same name (see [Secrets](#secrets)). To deploy a branch to dev: Actions, "Deploy dev", "Run workflow", pick the branch. To release: push a tag `vX.Y.Z` from `main`.

The build fixes the environment: `CLOUDFLARE_ENV=<env> vp run build` writes `dist/server/wrangler.json` for that environment only, and `wrangler deploy` refuses to deploy it to another one. Never run `wrangler deploy` by hand.

Workers Logs and traces are off in every environment ([deployment](docs/specs/deployment.md), "Workers Logs and traces stay off in every environment (v2)"): each block of `wrangler.jsonc` writes `observability` with `enabled`, `logs.enabled`, `logs.invocation_logs`, `logs.persist`, `traces.enabled` and `traces.persist` all `false`, and `check-build.sh` refuses a build with anything else. An invocation log would keep the URL and the metadata of every request for days, and the address of the edit mode is the key to a card. To see a deployed environment’s live requests and log lines, run `vp exec wrangler tail <worker>` (for example `dev-enmirumbo`) with an account login, or open the Worker's real-time logs in the dashboard; both are live only. Never turn Workers Logs or traces on, in `wrangler.jsonc` or in the dashboard.

Worker variables:

| Variable             | What it is                                                                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ENVIRONMENT`        | `local`, `dev`, `stage` or `prod`. Any other value, or none, closes `/admin` and asks not to index.                                                  |
| `ACCESS_TEAM_DOMAIN` | The Access team domain, `urekz.cloudflareaccess.com`.                                                                                                |
| `ACCESS_AUD`         | The AUD tag of the `enmirumbo admin` Access application. While it is empty, `/admin` answers 403.                                                    |
| `SITE_URL`           | The public URL of the environment, without a trailing slash: the base of every absolute URL.                                                         |
| `MEDIA_URL`          | The https origin of the environment's media hostname (ADR 0011), allowed by the CSP. Empty locally.                                                  |
| `UMAMI_WEBSITE_ID`   | `prod` only: the public Website ID of Umami Cloud, configured for the cut-over. Empty locally and in dev and stage.                                  |
| `TURNSTILE_SITE_KEY` | The public site key of the Turnstile widget: `enmirumbo` on `prod`, `enmirumbo-dev` on `dev` and `stage`, Cloudflare's always-pass test key locally. |
| `DEPLOY_BRANCH`      | `dev` only: the branch deployed, set by `deploy-dev.yml` and shown in the page footer.                                                               |
| `DEPLOY_COMMIT`      | `dev` only: the commit deployed, set by `deploy-dev.yml` and shown in the page footer.                                                               |

The prerendered legal pages are built before the deploy sets `DEPLOY_BRANCH` and `DEPLOY_COMMIT`, so on `dev` their footer does not name the branch.

Besides the Hyperdrive bindings, each environment binds `QUOTA_COUNTER`, the Durable Object of the per-IP quotas, and declares its class `QuotaCounter` in `exports` (see [Per-IP quotas](#per-ip-quotas)); Cloudflare creates its namespace on the first deploy of each environment, with nothing to set up by hand. The deploy stops before changing anything if the build lacks either. Each environment also binds `MEDIA`, its public media bucket, which must exist before its first deploy (see [Photos](#photos)); the deploy stops if the build binds another bucket or `MEDIA_URL` is not an https origin. And each binds `IMAGES`, Cloudflare Images, which transforms the uploaded photos; it is never declared with `remote`, so local runs and tests never reach the real service.

The Hyperdrive configurations hold the database credentials and are created by hand, two per environment: `enmirumbo-<env>` (cached) and `enmirumbo-<env>-fresh` (caching disabled), both on the direct (non-pooled) host of that environment's Neon branch. Their ids go in `wrangler.jsonc`; while an id is a placeholder, the deploy of that environment stops before changing anything.

### Photos

Business photos live in a public media bucket of R2 ([ADR 0011](docs/adr/0011-photos-in-r2-transformed-on-upload.md), amended): a bucket of public content that people or the admin upload, organized by prefix, never anything private (the backups have their own). Cloudflare serves it from the media hostname, a custom domain of the bucket, without the Worker. Production has its own bucket; `dev` and `stage` share one, because a binding or an R2 token cannot be limited to a prefix (so nothing deployed from a branch can reach production's photos), and because `dev` copies `stage`'s database, whose cards must point at photos that exist.

| Environment       | Bucket (binding `MEDIA`) | `MEDIA_URL`                       |
| ----------------- | ------------------------ | --------------------------------- |
| `local`           | `enmirumbo-media-local`  | empty: served under `/_media/`    |
| `dev` and `stage` | `enmirumbo-media-dev`    | `https://media-dev.enmirumbo.com` |
| `prod`            | `enmirumbo-media`        | `https://media.enmirumbo.com`     |

The media hostnames use the active `enmirumbo.com` zone. They are one level below the zone, as the [naming rule](AGENTS.md) asks, so Cloudflare's free Universal SSL certificate covers them.

- A business stores one photo key, 24 random characters of the identifier alphabet, prefixed with `dev_` only on dev (`newPhotoKey`, `src/core/photos/photo.ts`). The key determines its folder: dev keys use `dev/photos/<dev_key>/`, while stage, production and local keys keep `photos/<key>/`. `ENVIRONMENT` selects this policy in `src/lib/media-folder.ts`, passed to the core by `mediaBucket(env)`. Existing unmarked keys and objects stay in place and count as stage photos in the shared bucket. Each photo is two WebP objects: `photos/<key>/card.webp`, 400×400, for the listing card, and `photos/<key>/full.webp`, 1200×900, for the card, its share preview and its Schema.org block. Each carries `Cache-Control: public, max-age=31536000, immutable`: a key never changes its bytes, so browsers and Cloudflare's cache keep it for a year.
- Pages build a photo's address only through `src/lib/media.ts`, from `MEDIA_URL` and a stored key of a published card; a stored value that is not exactly a key the server generates is no photo, and the listing card shows its placeholder. The listing card shows the `card` variant with its size, and only the first card of a list loads it at once; the card shows the `full` one above its name. A deployed environment without an https `MEDIA_URL` shows no photo and logs it once.
- Locally `MEDIA_URL` is empty: the local Worker (`src/worker.ts`) serves Miniflare's local bucket, in `.wrangler/state`, at `/_media/<object key>`, only with `ENVIRONMENT` `local` and on `localhost`. `vp run db:seed` and the end-to-end setup write the seed's photos there, so `vp run dev` and `vp run preview` show them. To start again without them, delete `.wrangler/state`.
- The seed draws its photos when it runs (`src/core/db/seed/photos.ts`): a coloured rectangle with the made-up name and "FOTO DE MENTIRA", as lossless WebP from a small encoder in plain TypeScript (`src/core/db/seed/webp.ts`), so there is no image file in the repository and no native dependency. Each fake business with a photo has a fixed key, so every run writes the same objects.
- The registration uploads one photo in its own submission (`multipart/form-data`, a file field that accepts `image/jpeg,image/png,image/webp`, the formats the server takes, so iOS converts a HEIC photo to JPEG before sending it, with the policy above it and "Dejar mi ficha sin foto" below it). After the trap field, Turnstile, the fields, where a file over 5 MB (5 MiB) is already an error, and the quota, `storePhoto` (`src/core/photos/upload.ts`) checks its first bytes (JPEG, PNG or WebP, whatever its name), reads its header with the `IMAGES` binding's free `info` (the same format, at most 40 megapixels), and opens the original once: a working copy scaled down into 2400×2400, at most 4 at once per Worker instance (one more is "busy", never queued). Each variant is cut from that copy, `fit: "cover"` from the centre, as WebP at the first quality of 75, 60, 45 or 30 that fits its weight (60 KB and 250 KB), which keeps no metadata. Both are written under a new key, full first; a failed write, a duplicate number or a failed save deletes them. A normal photo costs three of the 5,000 unique transformations a month of the Free plan; past them Images answers error 9422, charges nothing, and the form asks for another photo or none.
- Whatever deletes a photo (a resubmission or an edit that replaces or removes one, a superseded edit, the permanent deletion of a card) goes through `deletePhoto` or `removePhoto` (`src/core/photos/upload.ts`), with the bucket `mediaBucket` builds (`src/lib/media-bucket.ts`): only an owned photo is deleted, both objects then both addresses from Cloudflare's cache of the media hostname, where the year of caching would keep serving them, with the purge by URL of its zone (`MEDIA_ZONE_ID`, `MEDIA_CACHE_PURGE_TOKEN`, see [Secrets](#secrets)). A purge that fails keeps only those two addresses for the hourly retry ([Purge of deleted photos](#purge-of-deleted-photos)). Locally nothing is purged. A foreign photo returns a successful skip, with no R2 delete, cache purge or deferred purge, while the rows change normally. Thus deleting, replacing or discarding copied stage content on dev preserves stage's photos; the deletion result never claims skipped objects were deleted.
- The daily orphan-photo sweep lists only its configured folder (`dev/photos/` on dev; `photos/` on stage, production and local) and removes only keys that no card or pending edit names and whose objects are all older than seven days. Stage never sees dev uploads, and dev never sees stage photos. Dev has no Cron Trigger: only its own task run on demand can sweep uploads abandoned by a database reset. The existing limits and continuation behavior are unchanged; deletion uses `removePhoto`, including its cache purge. See [Orphan-photo sweep](#orphan-photo-sweep).
- Astro reads at most 10 MiB of an action's body (`security.actionBodySizeLimit` in `astro.config.mjs`, from `ACTION_BODY_LIMIT` in `src/core/photos/limits.ts`; its default is 1 MiB). A photo somewhat over 5 MB still reaches the action, which keeps everything else that was written; a body over 10 MiB is refused unread with 413, and the form comes back empty with the photo's message.
- Locally, in `vp run dev`, `vp run preview`, the end-to-end tests and `vp test`, `IMAGES` is Wrangler's offline Images, which runs sharp (a dependency of Miniflare, with prebuilt binaries and no install script). It applies the sizes, `fit`, `gravity`, the rotation and the format, ignores the quality, strips metadata and spends nothing; so the weights, the qualities and Images' failures are tested with a fake binding (`test/worker/photo-upload.test.ts`). The photos it writes go to the local bucket and are served under `/_media/`.
- On the deploys to `dev` and `stage`, the seed writes its photos with a manifest to `SEED_MEDIA_DIR`, and the next step uploads them to `enmirumbo-media-dev` through R2's S3 API with `MEDIA_R2_ACCESS_KEY_ID` and `MEDIA_R2_SECRET_ACCESS_KEY`, an R2 token that can read and write that bucket only; that step has no database secret, and the seed's step has no R2 token. Nothing is seeded in production. New dev seed rows use marked keys in dev's folder; copied stage rows keep their keys, and dev omits those objects from its manifest. The upload refuses any object outside its target environment's folder. The end-to-end setup writes only the local bucket, under `photos/`.

Set up once, by hand, before the first deploy that binds `MEDIA` (a deploy fails while its bucket does not exist, and the merge to `main` deploys `stage`):

1. In the Cloudflare dashboard of the account that holds the `enmirumbo.com` zone: R2 object storage, Overview, Create bucket. Name `enmirumbo-media`, location Automatic, default storage class Standard, Create bucket. Repeat for `enmirumbo-media-dev`.
2. In `enmirumbo-media`: Settings, Custom Domains, Add, `media.enmirumbo.com`, Continue, Connect Domain. Wait until its status is Active. In `enmirumbo-media-dev`, the same with `media-dev.enmirumbo.com`.
3. In each bucket: Settings, Public Development URL. It must say it is disabled; if it is enabled, Disable, type `disallow`, Disallow.
4. In the `enmirumbo.com` zone: Caching, Configuration, Browser Cache TTL must be "Respect Existing Headers" (the default), so the objects' year of caching reaches browsers. Optionally, Caching, Tiered Cache, Smart Tiered Cache, as R2 recommends; it applies to the whole zone.
5. R2 object storage, Overview, API Tokens (Manage), Create Account API Token. Name `enmirumbo-media-dev-seed`, permission Object Read & Write, Specify bucket(s): Apply to specific buckets only, `enmirumbo-media-dev`, TTL Forever, Create API Token. Copy the Access Key ID and the Secret Access Key, and keep them in the password manager.
6. In GitHub: Settings, Environments, `dev`, Environment secrets, Add environment secret: `MEDIA_R2_ACCESS_KEY_ID` with the Access Key ID, then `MEDIA_R2_SECRET_ACCESS_KEY` with the Secret Access Key. Repeat in `stage` with the same two values.
7. Deploy `dev` (Actions, "Deploy dev", Run workflow). Wrangler does not call the R2 API to deploy, and Cloudflare checks the binding when the Worker is uploaded, so the deploy tokens need no new permission. If a deploy fails with an authentication error about an R2 bucket, edit that environment's `CLOUDFLARE_API_TOKEN` and add Workers R2 Storage Bucket Item Read on its bucket only (`enmirumbo-media` for `prod`, `enmirumbo-media-dev` for `dev` and `stage`).
8. Check the media hostname of `dev` and `stage`: the first request must answer 200 with `content-type: image/webp` and the cache header, a second one `cf-cache-status: HIT`, and the root 404:

```sh
url=https://media-dev.enmirumbo.com/photos/yya626vdevvbuxa5avc2n8e6/card.webp
curl -sI "$url" | grep -iE '^(HTTP|content-type|cache-control|cf-cache-status)'
curl -sI "$url" | grep -i '^cf-cache-status'
curl -s -o /dev/null -w '%{http_code}\n' https://media-dev.enmirumbo.com/
```

Production's hostname answers 404 to everything until the registration uploads the first photo.

### Security headers

Every response, in every environment, carries the headers of `src/lib/security-headers.ts`: the Worker adds them to its own (`src/worker.ts`), and the build writes them for the static assets in `_headers` (`src/integrations/static-headers.ts`). A response that already declares one keeps its value.

| Header                    | Value                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `Content-Security-Policy` | See below.                                                                                                        |
| `X-Content-Type-Options`  | `nosniff`                                                                                                         |
| `X-Frame-Options`         | `DENY`                                                                                                            |
| `Referrer-Policy`         | `strict-origin-when-cross-origin`; `strict-origin` on the panel, whose paths can point to a person's registration |

The content security policy of production with its configured Website ID (each directive on its own line here; the header is one line separated by `; `):

```text
default-src 'self'
script-src 'self' https://challenges.cloudflare.com https://cloud.umami.is
style-src 'self'
img-src 'self' https://media.enmirumbo.com
connect-src 'self' https://gateway.umami.is https://cloud.umami.is
frame-src https://challenges.cloudflare.com
frame-ancestors 'none'
object-src 'none'
base-uri 'none'
form-action 'self'
```

`img-src` takes the `MEDIA_URL` of the environment (none locally, where the photos come from the site itself). Turnstile needs only `https://challenges.cloudflare.com` in `script-src` and `frame-src` ([Cloudflare's reference](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)): its styles live in its own frame, so `style-src` stays `'self'`, and `connect-src` would need `'self'` only for pre-clearance, which the widgets do not use. Production alone allows `https://cloud.umami.is` in `script-src`, and `https://gateway.umami.is https://cloud.umami.is` in `connect-src`. On the panel, `form-action` also allows `https://urekz.cloudflareaccess.com`, where Access sends a submission whose session expired. No inline script or style is allowed, so the build keeps every stylesheet and script in a file (`build.inlineStylesheets: "never"` and `assetsInlineLimit: 0` in `astro.config.mjs`), and no page may carry a `style` attribute or an `is:inline` script of its own. The one exception is a card's Schema.org block, `<script type="application/ld+json">`: a data block that the browser never runs, so the policy does not apply to it. `vp run dev` leaves the policy out, because Vite's development pages need inline styles; `vp run preview` and every build send it.

To read the headers of a deployed environment, for a page of the Worker and for a static asset:

```sh
for path in /hidalgo/tizayuca /aviso-de-privacidad; do
  curl -sI "https://stage.enmirumbo.com${path}" |
    grep -iE '^(content-security-policy|x-content-type-options|x-frame-options|referrer-policy|x-robots-tag):'
done
```

Both must print the four security headers with the values above, with that environment's media hostname in `img-src`, and `X-Robots-Tag: noindex`.

## Secrets

Every secret lives in the GitHub Environments of this repository, `dev`, `stage` and `prod`, plus `backup` for the nightly backup ([ADR 0020](docs/adr/0020-secrets-in-github-environments.md)): Settings > Environments. A secret reaches only the jobs that declare its environment; `prod` releases its secrets only to tags `v*`, and `stage` and `backup` only to `main`. GitHub masks their values in the logs and never shows them again, so the originals stay in each provider and in the custodian's password manager.

| Secret                       | Environments                     | What it is                                                                                                                                                                       |
| ---------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`       | `dev`, `stage`, `prod`           | An account API token with the Editor role on that environment's Worker only.                                                                                                     |
| `CLOUDFLARE_ACCOUNT_ID`      | `dev`, `stage`, `prod`, `backup` | The Cloudflare account id.                                                                                                                                                       |
| `DATABASE_URL`               | `dev`, `stage`, `prod`, `backup` | The direct (non-pooled) connection string of that environment's Neon branch, `sslmode=verify-full`. In `backup`, production's, for the read-only role `enmirumbo_backup`.        |
| `NEON_API_KEY`               | `dev`                            | A Neon project-scoped API key, to reset the `dev` branch from `stage`.                                                                                                           |
| `NEON_PROJECT_ID`            | `dev`                            | The Neon project id.                                                                                                                                                             |
| `MEDIA_R2_ACCESS_KEY_ID`     | `dev`, `stage`                   | The Access Key ID of the R2 token `enmirumbo-media-dev-seed`, with Object Read & Write on `enmirumbo-media-dev` only (the same token in both).                                   |
| `MEDIA_R2_SECRET_ACCESS_KEY` | `dev`, `stage`                   | The Secret Access Key of that token.                                                                                                                                             |
| `R2_ACCESS_KEY_ID`           | `backup`                         | The Access Key ID of an R2 token with Object Read & Write on `enmirumbo-backups` only.                                                                                           |
| `R2_SECRET_ACCESS_KEY`       | `backup`                         | The Secret Access Key of that token.                                                                                                                                             |
| `TURNSTILE_SECRET_KEY`       | `dev`, `stage`, `prod`           | A Worker secret: the secret key of the Turnstile widget of the environment, `enmirumbo` in `prod` and `enmirumbo-dev` in `dev` and `stage` (the same value in both).             |
| `MEDIA_ZONE_ID`              | `dev`, `stage`, `prod`           | A Worker secret: the id of the `enmirumbo.com` zone that serves every media hostname. A secret because the repository holds no account or zone ids.                              |
| `MEDIA_CACHE_PURGE_TOKEN`    | `dev`, `stage`, `prod`           | A Worker secret: a Cloudflare API token with Zone, Cache Purge on the `enmirumbo.com` zone only, which purges deleted photos from the media cache (the same value in all three). |
| `RESEND_API_KEY`             | `dev`, `stage`, `prod`           | A Worker secret: a Resend API key for that environment, allowed to send from the verified `enmirumbo.com` domain (`us-east-1`).                                                  |

The Worker secrets are declared by name in `secrets.required` at the top level and in each Wrangler environment of `wrangler.jsonc`, today `TURNSTILE_SECRET_KEY`, `MEDIA_ZONE_ID`, `MEDIA_CACHE_PURGE_TOKEN` and `RESEND_API_KEY`; the per-IP quotas need none, since their key lives only in the memory of the Durable Object. Their values live in the GitHub Environments. The Deploy step of each workflow gets them through its own `env:` and runs `scripts/deploy/deploy-worker.sh`, which stops if one is missing, writes them to a file in the runner's temporary directory that only its owner can read, deploys with `wrangler deploy --secrets-file` and removes the file. A new Worker secret goes in `secrets.required`, in the GitHub Environments and in the `env:` of the three Deploy steps. Changing a secret takes a new deploy of that environment. Locally no real secret is needed; a `.dev.vars` file, ignored by git, holds any local value.

## Operations

### Submission and failure events

Workers Analytics Engine records the result of each registration and edit and the kind of each unexpected request failure. Points contain only the directory locality and fixed diagnostic vocabulary. Reports generate no submission events. Analytics Engine retains the points for three months and records their timestamps in UTC. The `EVENT_LOG` binding uses a separate dataset in each environment: `enmirumbo_events_local`, `enmirumbo_events_dev`, `enmirumbo_events_stage` and `enmirumbo_events_prod`. Local development simulates the binding and discards its writes.

| Column      | Value                                                                                 |
| ----------- | ------------------------------------------------------------------------------------- |
| `timestamp` | When the Worker logged the point, in UTC                                              |
| `index1`    | `registration`, `edit` or `failure`                                                   |
| `blob1`     | State and municipality slugs of the resolved locality, separated by a slash, or empty |
| `blob2`     | Form result or failure boundary (`page`, `action` or `worker`)                        |
| `blob3`     | Field and error codes, Turnstile verdict or failure kind, as applicable               |
| `blob4`     | Source-defined route pattern for failures when available, otherwise empty             |
| `double1`   | 1 per point                                                                           |

Send the SQL in a POST body to the Analytics Engine SQL API endpoint for the Cloudflare account with an Account Analytics Read bearer token. For estimated counts by outcome and detail over the last seven days, weight each point by `_sample_interval`. Use the dataset of the environment you are investigating. [SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/) · [Sampling](https://developers.cloudflare.com/analytics/analytics-engine/sampling/)

```sql
SELECT index1 AS source, blob1 AS locality, blob2 AS result, blob3 AS detail,
       SUM(_sample_interval * double1) AS events
FROM enmirumbo_events_prod
WHERE timestamp >= NOW() - INTERVAL '7' DAY
GROUP BY index1, blob1, blob2, blob3
ORDER BY events DESC
FORMAT JSON
```

### Duties under the published legal texts

Monitor the published email and directory WhatsApp. The panel's data-copy, rectification, unpublish and permanent-delete actions support the manual duties promised by the [privacy notice and terms](#legal-pages):

- Before publishing, contact the registered WhatsApp to confirm that the business exists and the number belongs to its registrant. Notify the business when published, send its card link, or explain rejection and allow correction and resubmission. Review reports and act; refuse photos that break the publication rules and explain why.
- For ARCO requests, ask for missing information within 5 business days, answer within 20 business days and apply an accepted request when answering, no later than 15 additional business days, free of charge. Before handing over, changing or deleting data, confirm that the request comes from the WhatsApp number registered with the business.
- Remove optional public fields or the photo on request, unpublish as soon as the business requests it, and permanently delete on request. Withdrawal of consent means unpublishing and deleting the data. Confirm completion within 20 business days. Do not keep sensitive or identification/banking data sent by WhatsApp.
- For "Si una ficha usa algo tuyo sin permiso", receive the claim by email with the card URL, the claimed photo, text or logo and grounds for ownership, the claimant's name, address and contact details, and their declaration under protest of truth. Remove it as soon as possible, notify the uploader and allow a reply if they believe it is an error. Remove repeat offenders' cards.
- Publish revised texts on the same pages and update their dates (and the notice version). Before an important notice change takes effect, notify businesses at their registered WhatsApp. Give registered businesses at least 15 days' WhatsApp notice before an important terms change, honor free takedown requests from those who disagree, and do not apply changes retroactively.
- Provide data to an authority only upon a written request in accordance with the law. Use backups only for recovery and let them expire after 30 days.

### Search protection at the Cloudflare edge

The `enmirumbo.com` zone has one WAF rate-limiting rule managed in Cloudflare, outside this repository, like the `www` Redirect Rule. Its expression is `http.request.uri.path wildcard "/*/*/buscar"`. It counts requests per IP and data center (the Free plan's characteristics), over 10 seconds; more than 20 requests blocks that IP for 10 seconds. The zone is shared by `dev`, `stage` and `prod`, so the rule applies to all three and uses the Free plan's one available rule. It complements the application's in-memory quotas before a request reaches the Worker. Cloudflare retains security events, including the IP, for up to 31 days, as disclosed by the notice.

Keep Bot Fight Mode off: on the Free plan its JavaScript detections cannot be disabled or skipped, and conflict with the content security policy and the public site's operation without JavaScript.

### Run one scheduled task on dev

Open `/admin/tareas` on `dev` (or locally) with global `tasks.run`, which the
system super admin role includes. Choose a task by its name, a locality time
zone and the date and time to run it as; use "Ver hora UTC" to check the instant,
then "Correr tarea". The same task code used by the hourly job runs once, so a
03:00-only task can be tried without waiting for 03:00. The result shows counts
or a counts-only failure; reloading it does not run anything. Nonexistent or
ambiguous daylight-saving times ask for another time. The screen works without
JavaScript, writes no audit entry of its own and is absent on `stage` and `prod`.
`dev` has no Cron Trigger; use this page for each manual run.

### Availability check

`monitor.yml` requests `https://enmirumbo.com/` and `/health` at minutes 7 and 37 of every hour ([ADR 0016](docs/adr/0016-ci-cd-monitoring-and-backups.md)). `/health` answers 200 `ok` only when the Worker reaches the database (`SELECT 1` through `HYPERDRIVE_FRESH`), and 503 `unavailable` otherwise. Each check is tried three times, 20 seconds apart, before the run fails, and the run names every check that failed. GitHub emails a failed run to the person who last changed the workflow's schedule.

When it fails: open the run to see which check failed, look at the live logs of the `enmirumbo` Worker in the Cloudflare dashboard (the health route logs why the database did not answer), and at the `prod` branch in the Neon console. To check again by hand: Actions, "Monitor prod", "Run workflow".

Every check wakes production's Neon compute, which then stays up about five minutes: up to about 30 of the 100 compute-unit hours a month of Neon's free plan.

### Backups

`backup.yml` runs every night at 03:23 Mexico City time, from `main`, with the secrets of the `backup` environment. It dumps production with `pg_dump` 18 in the custom format, as the read-only role `enmirumbo_backup`, checks that the dump reads back and holds table data, and uploads it to the private R2 bucket `enmirumbo-backups` as `prod/enmirumbo-<UTC date and time>.dump`. The run summary names the object with its size and SHA-256, which is also stored in the object's metadata. To take a backup by hand: Actions, "Backup prod", "Run workflow".

The bucket has no public hostname. Its lifecycle rule deletes each dump after 30 days, and its bucket lock keeps each dump at least that long, so nobody can delete or overwrite one earlier, not even the backup's token. The R2 token has Object Read & Write on that bucket only.

`enmirumbo_backup` exists only on the production branch. It was created once in the Neon SQL Editor, as the role that runs the migrations (`enmirumbodb_owner`), so the default privileges cover every table and sequence the migrations add to `public` and `drizzle`. A new schema needs the same grants, or the backup fails:

```sql
CREATE ROLE enmirumbo_backup WITH LOGIN PASSWORD '<generated password>';
GRANT USAGE ON SCHEMA public, drizzle TO enmirumbo_backup;
GRANT SELECT ON ALL TABLES IN SCHEMA public, drizzle TO enmirumbo_backup;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public, drizzle TO enmirumbo_backup;
ALTER DEFAULT PRIVILEGES IN SCHEMA public, drizzle GRANT SELECT ON TABLES TO enmirumbo_backup;
ALTER DEFAULT PRIVILEGES IN SCHEMA public, drizzle GRANT SELECT ON SEQUENCES TO enmirumbo_backup;
```

### Panel users and roles

Cloudflare Access lets in the emails on its policy; what each person may do comes from the database ([ADR 0021](docs/adr/0021-panel-users-roles-and-permissions.md)): `users`, `roles` with their `permissions`, and `role_assignments`, global or per locality. The migrations create the permission catalogue and the roles `super_admin` and `locality_admin`. The panel manages users at `/admin/usuarios` (global `users.manage`) and role bundles at `/admin/roles` (global `roles.manage`), through `src/core/access/manage.ts`. Create the user, assign a global role or a locality role in a specific municipality, and separately add their email to the Cloudflare Access policy. Deactivation takes away access and keeps assignments for reactivation; remove the email from Access too when a person leaves. The panel refuses to deactivate the last active super admin or remove their `super_admin` assignment, including competing requests. A system role cannot be edited; a role in use cannot change scope. These operations write no card audit entries.

`/admin` shows the review queue to users who may review any section of it; another active user with an assignment gets a home linking only to the sections they may open. An unknown or inactive user, or one without roles, still gets 403. Navigation omits sections that have no implemented screen yet.

The first super admin of each environment is created by hand in the Neon SQL Editor, on that environment's branch:

```sql
INSERT INTO users (email, name) VALUES ('<email on the Access policy, lowercase>', '<name>');
INSERT INTO role_assignments (user_id, role_id, role_scope)
SELECT u.id, r.id, r.scope FROM users u, roles r
WHERE u.email = '<the same email>' AND r.key = 'super_admin';
```

A locality is served only with its contact WhatsApp, the number "Perdí mi enlace" opens. The migrations create Tizayuca's locality inactive and without one. Until the panel can do it, a super admin sets the number and the active flag in `localities`, in the Neon SQL Editor of each environment:

```sql
UPDATE localities SET contact_whatsapp = '<ten digits>', active = true WHERE code = '13069';
```

On `dev` and `stage`, the [fictitious seed](#fictitious-seed) sets a fake number and turns Tizayuca on while no number is set; this statement replaces it, and the seed leaves it alone from then on.

### Turnstile's switch

Turnstile is on by default on the registration form, and later the edit form ([ADR 0012](docs/adr/0012-abuse-controls-quotas-and-turnstile.md)). It fails closed: when Cloudflare's challenge or siteverify is down, or Turnstile turns away legitimate people, nobody can register until it is turned off. The switch is the column `turnstile_enabled` of the one row of `site_settings`. To turn it off, or on again, run in the Neon SQL Editor of the environment's branch:

```sql
UPDATE site_settings SET turnstile_enabled = false;  -- off
UPDATE site_settings SET turnstile_enabled = true;   -- on again
```

No deploy is needed. The action reads the switch fresh, so it accepts submissions without a token at once; the form page reads it through the cached `HYPERDRIVE`, so it stops showing the widget within a minute (during that minute a person whose widget cannot load waits; turned back on, a form shown without the widget is refused once and comes back with it). With the switch off the trap field and the per-IP quota keep working. The panel will change it later (epic F).

### Daily email's switch

The `daily_admin_email_enabled` column in the one row of `site_settings` defaults to on. Production keeps the switch on and stage keeps it off. After the migration reaches stage, run the off statement in the Neon SQL Editor for the stage branch. To change the switch in any environment, run the corresponding statement in that environment's branch.

```sql
UPDATE site_settings SET daily_admin_email_enabled = false;  -- off
UPDATE site_settings SET daily_admin_email_enabled = true;   -- on again
```

No deploy is needed. Each scheduled or manual run reads the switch before preparing or retrying any email. An off run succeeds and reports `1 disabled`. Dev copies stage's database on each deploy, so it inherits stage's value.

### Daily registrations alert

The hourly job counts, for each active locality, the registrations of its local day (new and resubmitted cards, organic, in the locality's time zone) and alerts once a day when they pass the locality's `daily_registration_threshold`, 20 by default. It blocks nobody. The immediate alert remains a warning in the Worker log, `registration: the daily registrations of a locality passed its threshold`, with the fields `alert: "daily-registrations"`, `locality` (its INEGI code), `day`, `registrations` and `threshold`: Workers Logs are off, so it is seen only live, with `wrangler tail` or the Worker's real-time logs in the dashboard. The day of the last alert is kept in `daily_registration_alerted_on`, so the later runs of the day do not repeat it. Its atomic claim also keeps at most two count-only snapshots in `daily_registration_alert_snapshots`: the claimed local day and its preceding day, so today's early alert cannot overwrite yesterday before the email. The daily email reads yesterday's observed count and threshold; it does not deliver from the immediate log channel. To change the threshold of a locality, or turn its alert off with `NULL`, in the Neon SQL Editor:

```sql
UPDATE localities SET daily_registration_threshold = 30 WHERE code = '13069';
```

### Daily admin email

The hourly task `daily-admin-email` runs after the photo tasks. It prepares each active locality at 08:00 in its IANA time zone and sends its reviewers a plain-text summary through Resend, from `enmirumbo <avisos@enmirumbo.com>` with Reply-To `contacto@enmirumbo.com`. The domain is verified in `us-east-1`. The email includes counts of registrations, resubmissions, pending owner edits, unattended reports and items older than 48 hours; rejected cards and resolved edits reaching their retention day within the next seven local days; overdue rows still present, waiting owned cache addresses and an unfinished owned sweep older than 24 hours; and yesterday's registrations-threshold alert. It links only to the locality-filtered queue and “Todos los negocios”, using `SITE_URL`. It contains no card data. Nothing to report means no email.

Recipients come only from active panel users with `businesses.review` in that locality. Outside production, reserved `.test`, `.example`, `.invalid` and `example.com/net/org` domains are skipped and counted; production keeps them. There is no recipient environment variable. `RESEND_API_KEY` is a required Worker secret, one key per environment in the corresponding GitHub Environment (see [Secrets](#secrets)).

`daily_admin_email_state` keeps one row per locality, tagged with its environment so a stage-to-dev reset does not reuse stage's state. A conditional upsert prepares a later local day only, and commits an immutable count-only text and recipient snapshot before sending. A row lock serializes senders. The stable Resend key `daily-admin-email/<environment>/<locality>/<day>` protects a timeout or a lost database commit; the snapshot clears immediately on success. The task rechecks each snapshot recipient's active review permission before every attempt, and refuses the unchanged batch if one was revoked. Failed sends fail the run with counts only and may retry from 08:00 on the same local day, within 23 real hours of preparation, inside Resend's 24-hour key lifetime. A request times out after five seconds and refuses redirects. Provider errors, addresses and the key never enter logs.

At most five locality batches and 500 recipient messages go out per run, one HTTP request per locality and a separate message per recipient. A locality with more than 100 eligible recipients fails visibly instead of dropping anyone. Additional due localities stay prepared for the next hourly run of that same local day. The budget is 40 existing photo requests, five email requests and five reserved for the retention purge's overshoot, within Workers Free's 50.

To try it on dev, turn on the database switch, sign in with global `tasks.run`, make sure the locality has something to report and an active reviewer with a deliverable mailbox, then open `/admin/tareas`, select `daily-admin-email`, choose the locality's time zone and a date at `08:00`, and run it. The result reports only counts; a repeated successful local day sends nothing again. Dev has no trigger. Locally without `RESEND_API_KEY`, the same task builds the message and logs `previewed`, `sent` and `skipped` counts without delivering or claiming the day. A day whose 08:00 does not exist is skipped.

### Purge of deleted photos

Every photo object is cached a year on the media hostname, so deleting a photo also purges both of its addresses from Cloudflare's cache ([Photos](#photos); deployment, "A deleted photo is purged from the cache of the media hostname, and a purge that fails is retried every hour (v2)"). When the purge fails (Cloudflare does not answer, the token is wrong or expired, or `MEDIA_ZONE_ID` or `MEDIA_CACHE_PURGE_TOKEN` is not set), the photo's objects are still deleted, its two addresses wait in the table `photo_cache_purges`, which holds nothing else, and the hourly job (`photo-cache-purge`) retries them, 100 addresses a request and 10 requests a run, forgetting each one Cloudflare purges. A permanent deletion then tells the admin that the photo may still be seen a while. A run whose purge fails is a failed run of the Worker's Cron Trigger, logged as `scheduled: photo-cache-purge failed (<n> purged, <n> waiting, <n> failed purge(s))`; its cause is logged just before, by its HTTP status or Cloudflare's error codes (such as 10000 or 9109 for a token that may not purge the zone), never the token or an address. The retry selects only the environment's media hostname and folder before applying its bounds; copied stage URLs never get purged by dev or consume its batches. `dev` has no trigger, so its addresses wait for its task to run on demand (or disappear on its next database reset). Run `photo-cache-purge` from `/admin/tareas` to retry its waiting purges.

When it fails, check the secrets of that environment's GitHub Environment and the token in the Cloudflare dashboard, and deploy again after changing one. To see what waits, in the Neon SQL Editor of the environment's branch:

```sql
SELECT count(*), min(recorded_at) FROM photo_cache_purges;
```

### Retention purges

The task `retention-purge` of the hourly job (`src/core/review/purge.ts`; data-model, "Rejected registrations are permanently deleted after 90 days" and "Applied, discarded and superseded pending edits are purged after 30 days (v2)") deletes, once a day for each locality, at 03:00 local time:

- the cards still rejected 90 local calendar days after their rejection, with the panel's permanent deletion (their photos first, then their rows, which take their trades, reports, edits and link with them) and an entry `purge` of the scheduled job in the audit log; a card that was sent again is no longer rejected and stays;
- the pending edits applied, discarded or superseded 30 local calendar days ago, and the new photo one still names when no card names it. Edits write no entry in the audit log.

The days and the hour are the locality's, in its IANA time zone: the hourly job calls the task every hour, each run purges only the localities whose local hour is 3 (after midnight and before the admin's 08:00 email), and in the other hours it does nothing and reports zero counts; a day whose 03:00 does not exist because of a daylight saving jump is skipped and its items go the next day. An item is due from the first moment of the local day that is 90 (30) days after the local day it was rejected (resolved). One run purges at most 20 cards and 20 edits, oldest first, and starts no new item once it has deleted 15 photos; the rest waits for the next day's run. Registrations never verified are not purged: SMS verification is not built before the launch.

A run in which something could not be purged (the photo store did not answer, or a row could not be deleted) is a failed run of the Worker's Cron Trigger, logged as `scheduled: retention-purge failed (<n> card(s) purged, <n> not purged, <n> edit(s) purged, <n> not purged)`; the cause is logged just before, by its kind only. The item stays whole and the next day's 03:00 run tries it again, so check the photo store (`MEDIA` bucket) and the database when it keeps failing. Logs carry counts only, never a name, a number, a reason or a key. `dev` has no trigger, so nothing is purged there unless the task is run by hand. Its rows are purged normally even when they name stage photos: the shared deletion path skips those foreign objects and their cache, successfully; only dev-folder photos count toward its photo-deletion limit.

### Orphan-photo sweep

The hourly Worker task starts an R2 scan of its own photo folder once per UTC day: `photos/` on stage, production and local, `dev/photos/` on dev. Neither environment lists or deletes the other folder in their shared bucket. Each run lists at most 500 objects and removes at most 15 photos. A pass that reaches one of those bounds reports `continued` and resumes from its saved cursor (`orphan_photo_sweep_state`) on the next hourly run, which is not a failure. A failed listing, lookup or deletion keeps the cursor at its page, is retried next hour and fails the Cron Trigger visibly, with counts only. An object under the configured folder that is no photo's variant is counted as `invalidObjects` and never deleted; it fails the run once a day, when the pass reaches it, until you remove it by hand, and it never stops the rest of the bucket from being swept. The singleton also records the folder: a null folder preserves a legacy `photos/` pass, and a stage-to-dev reset starts a fresh dev pass without stage's cursor or completed day. A complete pass is skipped for the rest of that UTC day in its own folder.

The log report uses the counts `listedObjects`, `deletedPhotos`, `deletedObjects`, `referencedPhotos`, `youngPhotos`, `purgeDeferredPhotos`, `failed`, `invalidObjects`, `incomplete`, `continued` and `skipped`; it contains no photo key. Inspect the counts with `wrangler tail`; the daily email reads the current state and warns of an unfinished sweep pass older than 24 hours. The sweep runs on schedule in `stage` and production. Dev has no Cron Trigger; run its own sweep on demand to remove dev uploads abandoned by resets, since stage never sweeps them.

### Restore

In an incident, first use Neon's instant restore of the `prod` branch (Neon console, Branches, `prod`, Restore), which reaches 6 hours back on the free plan. For anything older, restore a dump. The steps below restore into `dev`, which is how the procedure is rehearsed; the next "Deploy dev" resets `dev` from `stage` again.

1. Download the dump: Cloudflare dashboard, R2, `enmirumbo-backups`, `prod/`, the object, Download. The dashboard saves it with `_` in place of `/`, as `prod_enmirumbo-<UTC date and time>.dump`; that is the `<file>` of the next steps. Compare `shasum -a 256 <file>` with the SHA-256 of its run summary.
2. Copy the direct connection string of the target branch from the Neon console (Connect, connection pooling off) and change `sslmode=require` to `sslmode=verify-full`. Keep it out of the shell history: run `read -rs TARGET_DATABASE_URL && export TARGET_DATABASE_URL`, paste it and press Enter.
3. Restore it with the PostgreSQL 18 client of the `postgres:18` image, from the folder that holds the dump, which the container sees as `/backup`. The image has no certificate authorities, so the machine's are mounted (`/etc/ssl/cert.pem` on macOS, `/etc/ssl/certs/ca-certificates.crt` on Debian and Ubuntu). It runs in a single transaction: on any error nothing changes.

   ```sh
   docker run --rm -e TARGET_DATABASE_URL -e PGSSLROOTCERT=/certs/ca.pem \
     -v /etc/ssl/cert.pem:/certs/ca.pem:ro -v "$PWD:/backup:ro" postgres:18 \
     sh -c 'pg_restore --clean --if-exists --no-owner --no-acl --single-transaction --exit-on-error --dbname "$TARGET_DATABASE_URL" /backup/<file>'
   ```

4. Check it: the migrations the dump knew are there.

   ```sh
   docker run --rm -e TARGET_DATABASE_URL -e PGSSLROOTCERT=/certs/ca.pem \
     -v /etc/ssl/cert.pem:/certs/ca.pem:ro postgres:18 \
     sh -c 'psql "$TARGET_DATABASE_URL" -c "SELECT count(*) FROM drizzle.__drizzle_migrations"'
   ```

5. On `dev`, run "Deploy dev" afterwards. On `prod`, take a backup by hand first, so the broken state is kept too, then restore and run the availability check.
