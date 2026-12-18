# Spec: legal-pages

## Requirements

### Requirement: Full privacy notice page at `/aviso-de-privacidad`

The site MUST publish the full privacy notice at the route `/aviso-de-privacidad` (a reserved segment in `src/lib/rutas-reservadas.ts`), inside the global layout, with a single `h1` with the literal text "Aviso de privacidad" and its sections as `h2`, with no skipped heading levels. The page MUST show, above the content, the current version of the notice and the date on which that text was published, on a single line with the literal form "Versión 3 · Última actualización: " followed by the date written in Spanish (for example "3 de septiembre de 2026"), where `3` is the current version identifier. The literal block of the requirement "Full text of the privacy notice (v3)" does not include that version: it is prepended to that same line when rendering, and for that reason it stays out of the guard's fingerprint (everything else in that block, including the date, does count). The terms and conditions carry NO version: their last-update line is rendered as is. The page MUST carry a visible link to the terms and conditions with the text "Términos y condiciones", and MUST NOT carry any link to a page that does not exist.

#### Scenario: the owner opens the privacy notice

- **WHEN** a business owner opens `/aviso-de-privacidad` on their phone
- **THEN** they see, inside the layout with header and footer, the heading "Aviso de privacidad", the line "Versión 3 · Última actualización: " with its date, and the full content of the notice

#### Scenario: the version shown is the current one

- **WHEN** the version shown by the page is compared with the literal declared in the code
- **THEN** they are the same, without anyone having to update the page by hand when a new version is released

#### Scenario: heading hierarchy of the notice

- **WHEN** the HTML of `/aviso-de-privacidad` is inspected
- **THEN** there is exactly one `h1` and each section of the notice is an `h2`, with no skipped heading levels

#### Scenario: the notice links to the terms

- **WHEN** the owner reaches the end of the privacy notice
- **THEN** they find a link with the text "Términos y condiciones" that takes them to `/terminos`, and no link in the notice points to a page that does not exist

### Requirement: The privacy notice has a stable version declared in a single place

The privacy notice MUST have a stable version identifier, declared as a single literal in a single code module, from which every surface that shows or stores it reads it (the full page, the form's consent block and the server that records the consent record). The identifier MUST be a string that only moves forward: the current version is `3` —the professionally reviewed texts published by EMR-58— and an already published version MUST NEVER be reused for another text. The version identifies the notice as a whole, which for these purposes is three inseparable pieces: the form's simplified notice, the literal of the consent checkbox and the full notice at `/aviso-de-privacidad`. The terms and conditions are NOT part of this version.

#### Scenario: a single source of the version

- **WHEN** the place where the notice version identifier is written is reviewed
- **THEN** it appears only once in the code, and the notice page, the registration form and the server read it from there, with no copies

#### Scenario: the current version

- **WHEN** the current version of the notice is queried
- **THEN** it is `3`, and it corresponds to the text that `/aviso-de-privacidad` and the form's consent block publish today

### Requirement: Changing the notice text without bumping the version breaks the verification

The project's automated verification MUST include a guard that ties the version to the text: it computes a fingerprint of the notice's versioned content —the text of the simplified notice, the literal of the consent checkbox and all the published content of the full notice (heading, draft mark while it is published, last-update line, introduction, sections with their paragraphs and bullets, and the closing link), excluding only the version line itself— and compares it against the fingerprint anchored for the current version. If they do not match, the verification MUST fail and say what to do: bump the version and anchor its fingerprint. The fingerprints of already published versions MUST stay recorded and MUST NOT be modified —in particular, the rebuild’s version `2` stays as is even though its text is no longer published: it is the proof of which text the consent records that cite it were signed against—; the fingerprint table MUST live next to the verification and not next to the text, so that fixing the text and "fixing" the fingerprint are not the same absent-minded gesture. The verification MUST also check that the current version has an anchored fingerprint and that it is the last one in the table.

The historical draft mark remains covered by the fingerprint model. Its removal is part of version `3`; the published reviewed texts carry no mark.

#### Scenario: someone edits the notice and does not bump the version

- **WHEN** a sentence of the full notice, of the simplified notice or of the checkbox literal is changed, leaving the current version as is
- **THEN** the automated verification fails and indicates that the notice text changed without releasing a new version

#### Scenario: a new version is released together with the text

- **WHEN** the notice text is changed, the version is bumped to the next one and the new fingerprint is anchored
- **THEN** the verification passes, the fingerprints of the previous versions stay recorded as they were and the table gains a row

#### Scenario: version without a fingerprint

- **WHEN** the current version is bumped without anchoring its fingerprint
- **THEN** the verification fails, because the current version must always have its fingerprint in the table

#### Scenario: the project contact data changes

- **WHEN** the responsible party's published address is changed
- **THEN** the verification fails until a new version is released: changing contact data changes the notice text and therefore releases a new version

#### Scenario: removing the draft mark also releases a new version

- **WHEN** the placeholders stop being published and with them the draft mark disappears from the page
- **THEN** the verification fails until a new version is released: the mark is published content and is part of the fingerprint

### Requirement: The reviewed texts release notice version 3

Publishing the reviewed texts (EMR-58, 2026-12-14) MUST release notice version `3`, with its fingerprint added after the unchanged row for version `2`. The full notice, the new consent checkbox, the completed project contact data and removal of the draft mark are covered by that release. The simplified notice MUST remain unchanged. Existing consent records MUST retain their original timestamp and version.

#### Scenario: earlier evidence survives publication

- **WHEN** the reviewed texts are published
- **THEN** the version-2 fingerprint and earlier consent records are unchanged, and new consents cite version `3`

#### Scenario: the form was opened before publication

- **WHEN** an owner opened the form with an earlier version and submits after publication
- **THEN** no registration is saved and they see "El aviso de privacidad cambió mientras llenabas esto. Léelo otra vez y vuelve a marcar la casilla." with their data retained and the current notice visible

### Requirement: The full notice carries the six minimum elements of the LFPDPPP

The full privacy notice MUST contain, each in its own visible section, the six minimum elements required by PRD §8: (1) identity and address of the responsible party, (2) the personal data that is processed, (3) the purposes of the processing, (4) the means to limit the use or disclosure of the data, (5) the mechanism to exercise ARCO rights, including the response deadline of at most 20 business days, and (6) the procedure by which changes to the notice will be communicated. None MUST be left implicit or spread across loose lines.

Element (4) MUST describe the actual operation today and not promise automatisms that do not exist. Two conditions: (a) the 90-day deletion period MUST be limited to **rejected** registrations —which is what PRD §6.3 and §8 say, the same as `/terminos` declares and the only thing the model can date, with `rejectedAt`—, never to every registration "that was not published", because a card in review has no purge clock and the notice would be promising an impossible deletion; and (b) the notice MUST say that the data subject's requests are handled by hand and on request (unpublishing as soon as the message arrives; everything else confirmed within at most 20 business days), without implying that a request of theirs resolves itself. The deletion of rejected registrations at 90 days is not a request from the data subject: that one the system does execute on its own, and the notice MUST NOT promise a shorter period than the one that is met.

#### Scenario: identity and address of the responsible party

- **WHEN** the owner looks for who is responsible for their data
- **THEN** they find the section "Quién es responsable de tus datos" with the name of the responsible party, their address and the contact channels without placeholders

#### Scenario: data processed and purposes

- **WHEN** the owner reads the notice
- **THEN** they find the section "Qué datos recogemos", which lists the required and optional fields of the form, and the section "Para qué usamos tus datos", which lists the purposes (reviewing the business, publishing the card, notifying them via WhatsApp and counting registrations in general numbers)

#### Scenario: means to limit use or disclosure

- **WHEN** the owner wants their landline to stop appearing, or their card to be taken down from the directory
- **THEN** they find the section "Cómo limitar el uso o la divulgación de tus datos", which tells them what they can ask for (not publishing a piece of data, unpublishing the card, permanently deleting it), that unpublishing is done as soon as their message arrives and that everything is handled by hand, with no automatic button, with confirmation within a maximum of 20 business days

#### Scenario: the 90-day period is the one for rejected registrations

- **WHEN** the owner reads what happens to the data of a registration that was not published
- **THEN** the notice says that the data of **rejected** registrations is permanently deleted at 90 days —the same as `/terminos` and PRD §6.3— and does NOT promise to delete the ones still in review

#### Scenario: ARCO rights with a 20-business-day deadline

- **WHEN** the owner wants to correct or delete their data
- **THEN** they find the section "Tus derechos ARCO" with the four rights, the data they must include in their request, the channels to send it and the phrase that they are answered "en un máximo de 20 días hábiles", at no cost

#### Scenario: procedure for changes to the notice

- **WHEN** the owner wants to know what happens if the notice changes
- **THEN** they find the section "Cambios a este aviso", which says that the new version is published on that same page with its updated date and that an important change is notified to them via WhatsApp at the registered number before it is applied

### Requirement: The full notice warns that the WhatsApp and the landline become public

The full notice MUST say clearly, in its own section, what information on the card is visible to anyone on the internet —including the business name, the WhatsApp and the landline, with buttons to write or dial directly—, that the zone is published but the exact address is not, unless the owner writes it themselves, that search engines may index the card, and which data is NEVER published (the postal code, the registration date, the internal review notes and the reason for a rejection). It is the same message as the form's simplified notice, here in its full version.

The enumeration MUST match exactly what the public card serves today, so it also includes: (a) that the address or references the owner writes feed the card's "Cómo llegar" button, which opens Google Maps with that address on the phone of whoever taps it (`buildDirectionsLink` in `src/lib/enlaces.ts`) —the data is not shared with anyone from the server, but it goes out to a third party as soon as a resident uses the button, and the owner has the right to know that before writing it—; and (b) that the business photo is public, with the policy on what may be depicted and what happens if it is not met. The form captures photos, so the notice MUST say what is accepted (the premises, the products or the work), what is not (people who can be recognized, because this notice covers the data subject's data and not the image of third parties) and that a photo that does not comply is not published. It MUST also say that the image is stored compressed and without the metadata the file carries —the GPS location of the shot, among others—, because that data is neither published nor kept.

#### Scenario: the notice says the WhatsApp is in plain view

- **WHEN** the owner reads the section "Qué queda público y qué no"
- **THEN** they read that their WhatsApp and their landline are visible on their card to anyone who enters the directory and that anyone can write to or call them from there

#### Scenario: the notice distinguishes zone from address

- **WHEN** the owner reads the same section
- **THEN** they read that their zone is published and not their exact address, and that if they write an address or references, those are published as is, with the warning to think about it if they work from home

#### Scenario: the address feeds the "Cómo llegar" button

- **WHEN** the owner reads the same section
- **THEN** they read that the address or references they write feed the "Cómo llegar" button on their card, and that whoever taps it opens Google Maps searching for that address with their zone and "Tizayuca, Hidalgo"

#### Scenario: the business photo is also public

- **WHEN** the owner reads the same section
- **THEN** they read that, if they upload a photo of their business, that photo is also public; that it must show their premises, their products or their work and not people who can be recognized; that a photo that does not comply is not published; and that the image is stored compressed and without the file's metadata, such as the GPS location

#### Scenario: what is never published

- **WHEN** the owner reads the same section
- **THEN** they read that the postal code, the registration date, the internal review notes and the reason for a rejection are seen only by whoever administers the directory

### Requirement: Terms and conditions page at `/terminos`

The site MUST publish the terms and conditions at the route `/terminos` (a reserved segment), inside the global layout, with a single `h1` with the literal text "Términos y condiciones" and its sections as `h2`. It MUST show the line "Última actualización: " with its date, the same as the notice, and MUST carry a visible link to the privacy notice with the text "Aviso de privacidad".

#### Scenario: the resident opens the terms

- **WHEN** anyone opens `/terminos` on their phone
- **THEN** they see, inside the layout with header and footer, the heading "Términos y condiciones", the line "Última actualización: " with its date and the full content

#### Scenario: the terms link to the privacy notice

- **WHEN** the owner reads the section of the terms that talks about their personal data
- **THEN** they find a link with the text "Aviso de privacidad" that takes them to `/aviso-de-privacidad`

### Requirement: The terms declare the directory an informational intermediary and disclaim the transactions

The terms MUST establish that enmirumbo is an informational intermediary: it only shows information, does not provide the services or sell the products on the cards, and does not charge for publishing nor charge commissions. They MUST explain that the transaction —price, work, delivery, payment, warranty, timing and any problem— is between the resident and the business. The liability limitation applies only as far as the law permits; enmirumbo remains responsible for what it publishes and verifies and how it protects personal data, without removing consumer rights. Each business is responsible for the truth and currency of its information. They MUST also explain what the "Negocio verificado" seal means (that the business exists and that the registered number is theirs) and what is NOT verified (quality, prices, licenses, permits, insurance or that the information is still current).

#### Scenario: disclaimer of the transaction between resident and business

- **WHEN** a resident hires a service from a business they found in the directory and something goes wrong
- **THEN** the terms already told them, in the section "Somos un intermediario informativo, no el negocio", that this deal is directly between them and the business and that the directory is not a party to it, does not guarantee or supervise it, with liability limited only as far as the law permits and consumer rights preserved

#### Scenario: real scope of the "Negocio verificado" seal

- **WHEN** someone wants to know what the verified seal backs
- **THEN** the terms say that it only confirmed that the business exists and that the number belongs to whoever registered it, and list what is not verified (quality, prices, licenses, permits, insurance and whether the information is still current)

### Requirement: The terms publish the moderation rules of PRD §6.3

The terms MUST publish the moderation rules of PRD §6.3, which would otherwise live only in the admin panel: cards are rejected (or withdrawn, if already published) for illegal activities or ones that require a license that cannot be demonstrated —with the PRD's examples: controlled medicines, weapons and informal loans—, offensive, discriminatory or sexual content, cards of other people's businesses registered without the business's authorization, and photos that do not comply with the directory's publication rules. They MUST also say that rejecting is not final (the reason is communicated via WhatsApp and the business can correct and resubmit), that the data of rejected registrations is deleted at 90 days, and that the directory reserves the right not to publish or to withdraw a card, including immediate takedown when the business itself requests it.

#### Scenario: the moderation rules are published

- **WHEN** an owner wants to know why their card could be rejected
- **THEN** they find in `/terminos` the complete list of the PRD §6.3 rules, with their examples, without having to ask anyone

#### Scenario: rejecting is not forever

- **WHEN** a business has its registration rejected
- **THEN** the terms already told them that the reason is communicated to them via WhatsApp, that they can correct and resubmit, and that the data of a rejected registration is deleted at 90 days

#### Scenario: withdrawal of cards

- **WHEN** a business asks for its card to be taken down, or a card breaks the rules
- **THEN** the terms make clear that the directory may not publish it or may withdraw it, and that when the business requests it the takedown is immediate

### Requirement: The reviewed texts publish the project contact data

Both legal pages MUST publish the reviewed project contact data, the date of 11 December 2026 and the applicable-law wording in the verbatim blocks below. Shared contact data and the publication date MUST have one source in `src/core/legal/placeholders.ts`. `PENDING_PLACEHOLDERS` MUST be empty and `PUBLISHED_DRAFT_MARK` MUST be null: neither page publishes a draft mark or bracketed missing data. The directory mailbox MUST receive mail and be monitored.

#### Scenario: complete published texts

- **WHEN** anyone opens either legal page
- **THEN** they find the reviewed text, completed contact data and publication date, without a draft mark or unfilled placeholders

#### Scenario: contact channels

- **WHEN** a business owner wants to exercise ARCO rights or a resident wants to report a card
- **THEN** the published email and directory WhatsApp are available in the relevant sections of both texts

### Requirement: The two legal pages are indexable and have their own metadata

`/aviso-de-privacidad` and `/terminos` MUST be indexable: neither MUST declare `noindex` (unlike the search results page and the panel). Each MUST expose its own title and its own description, different from the site's, so that a resident who searches for them reaches the right one.

#### Scenario: no noindex

- **WHEN** the metadata of the two legal pages is reviewed
- **THEN** neither asks search engines not to index it

#### Scenario: own title and description

- **WHEN** one of the two pages is shared or appears in a search engine
- **THEN** its title and description speak of that document and do not repeat the site's

### Requirement: The legal pages are mobile-first Server Components without client JavaScript

The two pages MUST be rendered as Server Components, without declaring `"use client"` and without adding their own client bundles: they are text. They MUST look complete and legible in a 390px viewport without horizontal scroll, with a comfortable reading width on desktop, and every tappable element (the links between documents) MUST measure at least 44px in its smaller dimension.

#### Scenario: they read well on the phone

- **WHEN** the owner opens either of the two pages in a 390px viewport
- **THEN** the text reads in full, without horizontal scroll, and the links can be tapped without surgeon-level precision

#### Scenario: no client JavaScript

- **WHEN** the site is built and the two legal pages are reviewed
- **THEN** neither uses the `"use client"` directive nor adds its own client JavaScript, and its content displays in full with JavaScript disabled

The requirements below state what the published reviewed texts MUST say. Their Spanish wording is in the verbatim blocks of "Full text of the privacy notice (v3)" and "Full text of the terms and conditions (reviewed)", which contain the professional legal review completed for EMR-58; a later change to the notice releases a new version.

### Requirement: The privacy notice names the processors (v2)

Added in v2 — source: PRD §7, ADR 0018.

The full notice MUST name the processors of the personal data and what each does: Cloudflare (hosting, storage, access control, anti-bot check), Neon (database), Twilio (SMS verification, only when the verification flag is on), Resend (email to the admin) and Umami (analytics). It MUST reference Cloudflare's Turnstile privacy addendum. It MUST NOT keep the generic wording "los proveedores que hacen funcionar el sitio (hospedaje y base de datos)" as the only mention.

#### Scenario: each processor

- **WHEN** the text of the notice is read
- **THEN** it names Cloudflare, Neon, Twilio, Resend and Umami, each with its purpose, and says Twilio is used only when SMS verification is on

#### Scenario: the Turnstile addendum

- **WHEN** the section on the anti-bot check is read
- **THEN** it references Cloudflare's Turnstile privacy addendum

### Requirement: The privacy notice states how the IP address is used (v2)

Added in v2 — source: PRD §7, ADR 0012.

The notice MUST say that the visitor's IP address is used for quotas for less than one hour, only in memory and as a keyed hash, and that it is never written to the database. The wording has passed professional legal review (EMR-58). The notice MUST separately describe Cloudflare’s edge search limits and security events with IPs retained for up to 31 days.

#### Scenario: the sentence

- **WHEN** the notice is read
- **THEN** it says the IP address is used for less than an hour, only in memory, as a keyed hash, and is never stored in the database

### Requirement: The privacy notice lists the cookies (v2)

Added in v2 — source: PRD §7, ADR 0007, ADR 0010.

The notice MUST list exactly two cookies: the functional cookie that holds only the slug of the chosen locality, and the Cloudflare Access cookie, which exists only on the admin panel. It MUST say that analytics use no cookies.

#### Scenario: the list

- **WHEN** the cookies section of the notice is read
- **THEN** it names the locality cookie with its content (only the slug) and the Access cookie (only in the admin panel), and says analytics use no cookies

### Requirement: The notice states the retention periods (v2)

Added in v2 — source: PRD §4, PRD §7.

The notice MUST state that rejected registrations are deleted after 90 days and applied, discarded or superseded pending edits after 30 days. Cards in review have no automatic purge deadline. Nightly backups retain deleted data for up to 30 more days and expire automatically.

#### Scenario: the periods

- **WHEN** the retention section of the notice is read
- **THEN** it says 90 days for rejected registrations and 30 days for resolved pending edits, with up to 30 more days in nightly backups

### Requirement: The notice describes access and rectification served from the panel (v2)

Added in v2 — source: PRD §7.

The notice MUST say that the rights of access, rectification, cancellation and opposition are served from the admin panel (unpublishing, deleting, editing any card and sending a copy of the data by WhatsApp), with a response within 20 business days, a request for missing information within 5 business days, and application of an accepted request on answering or within 15 additional business days. Before giving, changing or deleting data, the admin MUST confirm the registered WhatsApp; withdrawing consent means unpublishing and deleting the data. The notice MUST keep `contacto@enmirumbo.com` as the contact for data matters.

#### Scenario: the commitment

- **WHEN** the ARCO rights section of the notice is read
- **THEN** it states the response time of 20 working days and the contact `contacto@enmirumbo.com`

### Requirement: The notice takes a new version with the rebuild, and earlier consents keep their evidence (v2)

Added in v2 — source: PRD §7.

Publishing the text of version 2 of the product MUST release a new notice version with its own cryptographic fingerprint declared in the single place of the code, and the check of "Changing the notice text without bumping the version breaks the verification" MUST keep failing when the text changes without raising the version. Whoever accepted an earlier version keeps that evidence.

The rebuild numbers its notice versions on its own (decision of the product owner, 2026-10-14): its first notice was version `2`, even though the prototype also published a text it called version `2`. The fictitious seed and registration form now read the current version `3` from the shared version module. No consent record of the rebuilt database names a version of the prototype, and the prototype's database does not survive the cut-over, so the number points no evidence at two texts. From here on, a version published by the rebuild is never reused.

#### Scenario: new version and fingerprint

- **WHEN** the amended text is published
- **THEN** the declared version is new, its fingerprint matches the text, and the verification passes

#### Scenario: the text changes without the version

- **WHEN** the text is edited and the version is not raised
- **THEN** the verification fails

#### Scenario: earlier evidence

- **WHEN** a business that consented to an earlier version is read
- **THEN** its record still names that earlier version

The fingerprint is the SHA-256 of the versioned content as data (`versionedNoticeContent` in `src/core/legal/version.ts`): one entry per piece, in reading order, each tagged with its role —the simplified notice, the literal of the checkbox, the `h1`, the draft mark while it is published, the last-update line, the introduction, every `h2`, paragraph and list item, and every link with its destination—, with whitespace collapsed the way HTML collapses it. It is neither the source file nor the HTML: reformatting the code, or changing the markup or the styles of the page, does not change it, while changing a word, a punctuation mark, the order of the blocks or where a link leads does. A test MUST check that each legal page publishes exactly that content, so that nothing reaches the page outside the fingerprint. The table of fingerprints lives in `test/scripts/notice-version.test.ts`, next to the verification.

#### Scenario: formatting does not release a version

- **WHEN** the code of the notice is reformatted, or the markup or the styles of the page change, and what the page shows does not
- **THEN** the fingerprint is the same and the verification passes

#### Scenario: nothing is published outside the fingerprint

- **WHEN** the page of the notice renders a text that is not in the versioned content, or leaves one out
- **THEN** the verification fails

### Requirement: The list of operational pending items reflects the published texts

`OPERATIONAL_PENDING_ITEMS` in `src/core/legal/placeholders.ts` MUST list each commitment the published texts make that the system does not yet keep and that the texts do not present as a manual task, with the commitment, current behavior and the work item identifying the gap or its follow-up. It MUST NOT appear on the legal pages. Remove a row when it stops being true; an empty list is valid when there are no such gaps. Manual duties and deadlines belong in README Operations.

The former rows on access and rectification, IP quotas and backups MUST be removed: the panel edits any card and provides a data copy; search, report, registration and edit quotas keep keyed counters in memory with windows of at most an hour, and their wording has passed legal review; the notice now explains the 30-day nightly backups. Named processors, Access and retention purges are not pending either.

One row remains for the new five-year license in "Tu foto y tus textos": the system has no license renewal date or expiry check to stop serving an unchanged published card after five years. Takedown requests are handled through the panel, so that part is not pending.

#### Scenario: resolved commitments leave

- **WHEN** the list is reviewed against the published texts and implemented features
- **THEN** it contains no rows claiming access, rectification, the quotas, legal review of IP wording or disclosure of backups are pending

#### Scenario: the license term is bounded

- **WHEN** a card remains published without an update for five years
- **THEN** the list identifies that its continued display is not yet constrained by the license term, with follow-up required

### Requirement: The legal pages are prerendered, belong to no locality and name none (v2)

Added in v2 — source: ADR 0003, decision of the product owner, 2026-10-14 (`base-layout`, "Pages outside a locality name no locality (v2)").

`/aviso-de-privacidad` and `/terminos` MUST live at the site root, outside every locality: every locality links to the same two pages. They MUST be prerendered when the site is built, without reading the database, and served as static assets at their address without a trailing slash (`/aviso-de-privacidad/` redirects to `/aviso-de-privacidad`). They MUST NOT name any locality: not in their text, their title, their description or their footer, which has no line for the neighbours.

Amended on 2026-10-31 (EMR-61) by decision of the product owner: the legal pages stay prerendered and directly reachable at their addresses, with their existing footer links. While no locality is active, the dynamic coming-soon root and root 404 omit legal links from their footer; pages of an active locality show them again.

This amends the parts of this spec that put the locality in the legal texts: the descriptor of both introductions is "enmirumbo, el directorio de negocios locales" (scenarios "the notice names the site with the current brand" and "the terms name the site with the current brand"); the published address belongs to the responsible party, independently of any locality served by the directory; the sentence on "Cómo llegar" searches "junto con tu colonia, tu municipio y tu estado" (scenario "the address feeds the 'Cómo llegar' button"); "Qué es enmirumbo" says "Es un directorio de negocios y servicios locales, organizado por municipio."; and "Podemos retirar una ficha" speaks of "un negocio real del municipio donde está publicada". The texts are in "Full text of the privacy notice (v3)" and "Full text of the terms and conditions (reviewed)".

The simplified notice of the registration form lives inside a locality and keeps naming it, read from the locality record ("enmirumbo, el directorio de negocios de {municipio}", `base-layout`, "Every text that names the locality reads it from the locality record (v2)"). The notice version covers its text with the mark `{municipio}`, so every locality accepts the same version.

Prerendered pages are built before the deploy sets `DEPLOY_BRANCH` and `DEPLOY_COMMIT`, so on `dev` they carry no deploy footer. Dev and stage (and unknown environments) give them `X-Robots-Tag: noindex` through the `_headers` file of the build (`base-layout`, "Dev, stage and unknown environments stay out of search engines (v2)"). Production and local builds add no such rule; the pages declare no `noindex` of their own and are indexable there.

Amended at the cut-over (EMR-61) by decision of the product owner: production is open to search engines from the launch.

#### Scenario: the pages are static

- **WHEN** the site is built
- **THEN** the build writes `aviso-de-privacidad.html` and `terminos.html` among its static assets without reading the database, and `/aviso-de-privacidad` and `/terminos` answer 200 with those files

#### Scenario: no locality named

- **WHEN** either legal page is read, with its title, its description and its footer
- **THEN** no locality is named and the footer has no line for the neighbours, while it keeps the links "Aviso de privacidad" and "Términos y condiciones"

#### Scenario: the simplified notice of a locality

- **WHEN** the simplified notice is shown in the form of a locality
- **THEN** it names the municipality of that locality, and the notice version and its fingerprint are the same in every locality

### Requirement: Full text of the privacy notice (v3)

Added in v2 — source: PRD §7, ADR 0012, ADR 0014, ADR 0018, decision of the product owner, 2026-10-14.

The content published at `/aviso-de-privacidad` MUST be literally the following (the headings marked with `##` are the page's `h2`; the bullets are lists). It is approved content, not free copy: changing it changes this spec and releases a new notice version. It is the professionally reviewed text approved for publication on 2026-12-14 (EMR-58), dated 11 December 2026. As in "Full privacy notice page at `/aviso-de-privacidad`", the page prepends the version to the last-update line ("Versión 3 · Última actualización: …"). `src/core/legal/privacy-notice.ts` holds it, and a test fails when the module and this block differ.

The reviewed notice retains cards in review without an automatic purge deadline; only rejected cards and resolved pending edits have the stated automatic deadlines.

```
Aviso de privacidad

Última actualización: 11 de diciembre de 2026

Este aviso explica, sin rodeos, qué datos nos das cuando registras tu negocio en enmirumbo, el directorio de negocios locales, para qué los usamos, qué queda público y cómo puedes pedirnos que los corrijamos o los borremos. Está hecho conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.

## Quién es responsable de tus datos

El responsable del directorio enmirumbo y de los datos personales que nos das es Jorge Luis Pilo Torres, con domicilio en Mandarina, edificio 17, departamento 102, Unidad Las Cañas, Jojutla, Morelos, C.P. 62900.

Quien atiende todo lo relacionado con tus datos es la misma persona que administra el directorio. Escríbele al correo contacto@enmirumbo.com o por WhatsApp al 779 102 6807.

## Qué datos recogemos

Los que tú escribes en el formulario de registro:

- Obligatorios: el nombre de tu negocio, la categoría, tu número de WhatsApp de 10 dígitos, tu código postal y tu colonia.
- Opcionales: qué ofreces, si haces entregas o vas a domicilio, teléfono fijo, dirección o referencias, horario, el link de tu Facebook y, si la subes, una foto de tu negocio.

No pedimos ni tratamos datos sensibles. Tampoco te pedimos CURP, RFC, credencial de elector ni datos bancarios. Si nos los mandas por WhatsApp, no los guardamos.

Guardamos también la fecha y la hora en que aceptaste este aviso y su versión: es la constancia de que nos diste tu permiso para usar tus datos.

Si reportas un negocio, guardamos el motivo que elijas y el comentario que escribas. El reporte no pide tu nombre ni tu contacto: no pongas datos personales en el comentario.

## Para qué usamos tus datos

Todas estas finalidades son necesarias para darte el servicio que pides al registrarte:

- Para revisar que tu negocio existe y que el número que registraste es tuyo: te escribimos o te llamamos por WhatsApp antes de publicar.
- Para publicar tu ficha en el directorio, que es a lo que vino todo esto: que los vecinos te encuentren y te contacten.
- Para avisarte cuando publicamos tu ficha, para mandarte su link y para decirte, si fuera el caso, por qué no la publicamos.
- Para atender lo que nos pidas sobre tus datos.
- Para contar cuántos negocios se registran y cuántos se publican, en números generales, y saber si el directorio está sirviendo.
- Para proteger el sitio del abuso automatizado.

No hay finalidades adicionales que necesiten otro permiso tuyo: no usamos tus datos para publicidad, ni nuestra ni de terceros, ni para nada distinto de tener el directorio funcionando.

## Qué queda público y qué no

Cuando aprobamos tu registro, tu ficha se publica y cualquier persona con internet puede verla: el nombre de tu negocio, la categoría, tu colonia, lo que escribiste en "¿Qué ofreces?", tu horario, si haces entregas, el link de tu Facebook y —esto es lo más importante— tu WhatsApp y tu teléfono fijo, con botones para escribirte o marcarte directo. Trátalos como números de contacto de tu negocio: quien sea puede verlos y usarlos.

Publicamos tu colonia, no tu domicilio exacto ni tu código postal. Si tú escribes una dirección o referencias en el formulario, eso también se publica tal cual: piénsalo si atiendes desde tu casa.

Esa dirección también alimenta el botón "Cómo llegar" de tu ficha: quien lo toca abre Google Maps en su teléfono, buscando lo que escribiste junto con tu colonia, tu municipio y tu estado.

Si subes una foto de tu negocio, esa foto es pública igual que lo demás. La foto es opcional y debe mostrar tu local, tus productos o tu trabajo: que no salgan personas que se puedan reconocer, porque este aviso cubre tus datos y no la imagen de otras personas. Si una foto no cumple, no la publicamos y te decimos por qué al revisar tu registro. Antes de guardarla la comprimimos y le quitamos los datos ocultos que trae el archivo —como la ubicación GPS de dónde se tomó—: eso no se publica ni se conserva.

Buscadores como Google pueden encontrar tu ficha y mostrarla en sus resultados. Para eso está hecho el directorio.

Lo que nunca se publica: tu código postal, la fecha en que te registraste, las notas internas de la revisión y el motivo por el que, en su caso, no publicamos tu ficha. Eso solo lo ve quien administra el directorio.

## Con quién compartimos tus datos

Con nadie. No vendemos, no rentamos ni intercambiamos tus datos, y no hacemos transferencias que necesiten tu permiso.

Los únicos terceros que participan son los proveedores que hacen funcionar el sitio. Tratan los datos por cuenta nuestra, para lo que hace cada uno, y algunos tienen sus servidores fuera de México:

- Cloudflare: hospeda el sitio y las fotos de los negocios, protege la entrada al panel de quien administra el directorio y revisa, con su herramienta Turnstile, que quien envía un formulario sea una persona y no un programa.
- Neon: guarda la base de datos del directorio.
- Twilio: te manda por SMS un código para confirmar tu número, solo si tenemos encendida esa verificación.
- Resend: manda los correos de aviso que recibe quien administra el directorio.
- Umami: cuenta las visitas al sitio y algunos clics, sin cookies y sin guardar datos que te identifiquen.

Para hacer su revisión, Turnstile recibe datos técnicos de tu navegador, como tu dirección IP, y Cloudflare también los usa para mejorar su detección de programas automáticos, según las reglas de privacidad que publica para esa herramienta:

Anexo de privacidad de Turnstile, de Cloudflare (en inglés)

Solo entregaríamos datos a una autoridad que nos los pida por escrito y conforme a la ley.

## Cuánto tiempo guardamos tus datos

Guardamos los datos de tu ficha mientras esté publicada o en revisión, y también si la despublicamos, hasta que nos pidas borrarla. En estos casos los borramos de forma definitiva sin que nos lo pidas:

- Si rechazamos tu registro, sus datos se borran a los 90 días.
- Cuando nos mandas cambios para tu ficha, los guardamos mientras los revisamos. Una vez que los aplicamos o los descartamos, o que los reemplazas con otros más nuevos, se borran a los 30 días.

Cuando borramos algo, sale del directorio y de nuestra base de datos. Las copias de respaldo, que hacemos cada noche por si algo falla, lo conservan hasta 30 días más: no las usamos para nada más y se eliminan solas.

## Cómo limitar el uso o la divulgación de tus datos

- Dinos qué no quieres publicar: si prefieres que tu teléfono fijo, tu horario, tu dirección o tu foto no aparezcan en la ficha, escríbenos y los quitamos.
- Pide que despubliquemos tu ficha: en cuanto nos llega tu mensaje la bajamos del directorio, sin trámites ni explicaciones.
- Pide que borremos todo: eliminamos tu registro de forma definitiva, no solo lo escondemos.

Todo esto lo hace a mano quien administra el directorio, desde su panel, cuando tú lo pides: no hay un botón que lo haga solo. Escríbenos por WhatsApp o por correo y te confirmamos que quedó hecho en un máximo de 20 días hábiles.

## Tus derechos ARCO

Tienes derecho a acceder a tus datos, a rectificarlos si están mal, a cancelarlos (que los borremos) y a oponerte a que los usemos. Eso son los derechos ARCO. También puedes retirar en cualquier momento el permiso que nos diste al registrarte: como tu ficha depende de ese permiso, retirarlo significa que la despublicamos y borramos tus datos.

Los atiende quien administra el directorio desde su panel: según lo que pidas, te manda por WhatsApp una copia de tus datos, corrige tu ficha, la despublica o la borra de forma definitiva.

Para ejercerlos escríbenos al correo contacto@enmirumbo.com o por WhatsApp al 779 102 6807 y dinos:

- tu nombre y por dónde quieres que te contestemos;
- qué quieres: ver tus datos, corregirlos, borrarlos, oponerte a que los usemos o retirar tu permiso;
- el nombre de tu negocio y el número de WhatsApp con el que lo registraste;
- si es una corrección, qué debe decir.

Si nos falta algo para atenderte, te lo pedimos dentro de los 5 días hábiles siguientes. Te contestamos en un máximo de 20 días hábiles y, si tu solicitud procede, la aplicamos en cuanto te respondemos, y nunca después de 15 días hábiles más. No cobramos nada por esto.

Como el registro no usa cuentas ni contraseñas, antes de entregar, cambiar o borrar algo confirmamos que la solicitud viene del mismo número de WhatsApp con el que se registró el negocio. Es para que nadie más pueda tocar tu ficha.

## Cookies y datos de navegación

El directorio público no usa cookies de publicidad ni rastrea a los vecinos que lo visitan. El sitio usa solo dos cookies:

- La del municipio que eliges en la página de inicio cuando el directorio está en más de un municipio: guarda solo el nombre de ese municipio tal como aparece en la dirección del sitio, para llevarte ahí la próxima vez, y nada más.
- La de Cloudflare Access, que solo existe en el panel de administración: mantiene abierta la sesión de quien administra el directorio.

Umami, la herramienta con la que contamos las visitas, no usa cookies.

Cuando haces una búsqueda, mandas un reporte o envías un formulario del sitio, nuestro servidor usa tu dirección IP para limitar cuántas veces se puede hacer eso en poco tiempo y así frenar el abuso automatizado. No la usa tal cual: la convierte en un código con una clave secreta, y ese código vive solo en su memoria y por menos de una hora. Nuestro servidor nunca escribe tu IP ni ese código en la base de datos, ni los liga a tu ficha.

Además, Cloudflare, que hospeda el sitio, recibe tu dirección IP en cada visita, porque sin ella no puede entregarte las páginas ni protegerlas. En su propia red cuenta cuántas búsquedas llegan desde cada dirección IP y frena por unos segundos a la que hace demasiadas, antes de que lleguen a nuestro servidor. Cloudflare guarda registros de seguridad —esos bloqueos y una muestra de las visitas, con la IP— hasta por 31 días, y solo quien administra el directorio puede consultarlos. No los usamos para saber quién eres ni los ligamos a ninguna ficha.

Estas medidas hacen falta para que el sitio funcione y esté protegido, así que no se pueden desactivar.

## Cambios a este aviso

Si cambiamos este aviso, publicamos la versión nueva en esta misma página y actualizamos la versión y la fecha de arriba. Si el cambio es importante —por ejemplo, si empezamos a usar tus datos para algo nuevo—, te avisamos por WhatsApp al número que registraste antes de aplicarlo. Darle una repasada a esta página de vez en cuando es la forma de estar al tanto.

## Si crees que no respetamos tus derechos

Puedes acudir a la Secretaría Anticorrupción y Buen Gobierno, que desde 2025 es la autoridad en materia de protección de datos personales en México.

Términos y condiciones
```

The line "Anexo de privacidad de Turnstile, de Cloudflare (en inglés)" is the link to `https://www.cloudflare.com/turnstile-privacy-policy/`, which opens in a new tab with `rel="noopener noreferrer"`. The last line is the link to `/terminos`.

#### Scenario: the published text is the approved one

- **WHEN** what `/aviso-de-privacidad` shows is compared with this block
- **THEN** they match paragraph by paragraph, apart from the version that the page prepends to the last-update line

#### Scenario: the notice names the site without a locality

- **WHEN** the owner reads the introduction and the section "Quién es responsable de tus datos"
- **THEN** the site is "enmirumbo, el directorio de negocios locales", and the responsible party’s own address is published independently of the directory’s localities

### Requirement: Full text of the terms and conditions (reviewed)

Added in v2 — source: decision of the product owner, 2026-10-14.

The content published at `/terminos` MUST be literally the following (the headings marked with `##` are the page's `h2`). It is professionally reviewed content, not free copy. `src/core/legal/terms.ts` holds it, and a test fails when the module and this block differ.

```
Términos y condiciones

Última actualización: 11 de diciembre de 2026

Estas son las reglas de enmirumbo, el directorio de negocios locales, para los negocios que se registran y para los vecinos que los buscan. Si registras tu negocio, las aceptas al marcar la casilla del formulario. Si solo consultas el directorio, son las reglas con las que funciona.

## Quién opera enmirumbo

enmirumbo lo opera Jorge Luis Pilo Torres, con domicilio en Mandarina, edificio 17, departamento 102, Unidad Las Cañas, Jojutla, Morelos, C.P. 62900. Para cualquier duda, queja o aclaración escríbenos al correo contacto@enmirumbo.com o por WhatsApp al 779 102 6807.

## Qué es enmirumbo

Es un directorio de negocios y servicios locales, organizado por municipio. Sirve para dos cosas: que un negocio publique su ficha gratis y que un vecino lo encuentre y le escriba por WhatsApp. Nada más.

No cobramos por registrarse, no vendemos nada, no cobramos comisiones y no hay cuentas ni contraseñas.

## Somos un intermediario informativo, no el negocio

enmirumbo solo muestra información. No prestamos los servicios ni vendemos los productos que aparecen en las fichas.

Cuando le escribes a un negocio por WhatsApp, sales de este sitio. Lo que pase después —el precio, el trabajo, la entrega, el pago, la garantía, los tiempos y cualquier problema— es un trato directo entre tú y ese negocio. enmirumbo no es parte de ese trato, no lo garantiza y no lo supervisa.

Por eso, hasta donde la ley lo permite, no respondemos por daños, pérdidas o desacuerdos que salgan de un servicio o una compra contratados con alguien que encontraste aquí. Sí respondemos por lo que nos toca a nosotros: lo que publicamos, lo que verificamos y cómo cuidamos tus datos. Nada de lo que dice aquí te quita los derechos que la ley te da como consumidor. Si algo sale mal, resuélvelo con el negocio; y avísanos, porque nos sirve para moderar el directorio.

## Qué verificamos y qué no

Antes de publicar una ficha le escribimos o le llamamos al número registrado para confirmar dos cosas: que el negocio existe y que el número es de quien lo registró. Eso, y nada más que eso, es lo que significa el sello "Negocio verificado". No es una recomendación ni un certificado.

Lo que no verificamos: la calidad del trabajo, los precios, que el negocio tenga licencias, permisos o seguros, ni que lo que dice su ficha siga siendo cierto con el tiempo. Esa información la escribe cada negocio y es su responsabilidad que sea verdadera y esté al día.

Si un negocio cierra o cambia sus datos y no nos avisa, su ficha puede quedar desactualizada. Avísanos y la corregimos o la bajamos.

## Reglas para registrar un negocio

Para registrar un negocio debes ser mayor de edad y ser su dueño o tener su permiso. Lo que escribas debe ser cierto y poder comprobarse, y tu negocio debe contar con los permisos que su giro necesite.

Revisamos a mano cada registro antes de publicarlo. Rechazamos —o retiramos, si ya estaba publicada— cualquier ficha que caiga en esto:

- Actividades ilegales, o que necesitan una licencia o un permiso que no se pueda demostrar: venta de medicamentos controlados, armas, préstamos informales y parecidos.
- Promesas de curar, de resultados garantizados o de "productos milagro" en fichas de salud, belleza o suplementos.
- Contenido ofensivo, discriminatorio o sexual.
- Fichas de negocios ajenos registradas por alguien sin autorización del negocio: solo lo registra su dueño o alguien con su permiso.
- Fotos que no cumplan las reglas de publicación del directorio.
- Datos falsos, un número de contacto que no es del negocio, o registrar la misma ficha varias veces.

Rechazar no es para siempre: te avisamos por WhatsApp con el motivo y puedes corregir y volver a enviar tu registro. Los datos de los registros rechazados se borran a los 90 días.

## Tu foto y tus textos

La foto y los textos de tu ficha siguen siendo tuyos. Al registrarte nos das permiso —una licencia gratuita y no exclusiva— para mostrarlos en el directorio, ajustar su tamaño y su formato, y usarlos para dar a conocer el directorio, mientras tu ficha esté publicada y por un máximo de cinco años, que se renuevan cada vez que actualizas tu ficha. A cambio publicamos tu ficha sin costo. El permiso se acaba cuando nos pides bajarla.

Nos confirmas que la foto y los textos son tuyos o tienes permiso para usarlos, que no copian la marca ni el trabajo de alguien más y que en la foto no salen personas que se puedan reconocer ni menores de edad. Si alguien reclama por lo que subiste, la responsabilidad es tuya.

## Podemos retirar una ficha

Nos reservamos el derecho de no publicar o de retirar cualquier ficha, o su sello, que rompa estas reglas o que ya no corresponda a un negocio real del municipio donde está publicada, o cuando una autoridad nos lo ordene. Y si el propio negocio nos pide que la bajemos, la bajamos de inmediato.

## Si ves algo raro

Si encuentras una ficha falsa, un negocio que ya cerró, a alguien que se hace pasar por otro o algo que rompe estas reglas, usa "Reportar este negocio" en la ficha o escríbenos al correo contacto@enmirumbo.com o por WhatsApp al 779 102 6807. Lo revisamos y actuamos.

## Si una ficha usa algo tuyo sin permiso

Si una ficha usa sin permiso una foto, un texto o un logotipo tuyo, escríbenos a contacto@enmirumbo.com con: la dirección de la ficha, qué es lo tuyo y por qué, tu nombre, tu domicilio y cómo contactarte, y la declaración, bajo protesta de decir verdad, de que lo que dices es cierto. Lo retiramos lo antes posible y le avisamos a quien lo subió, que puede contestar si cree que es un error. A quien repita esto le retiramos sus fichas.

## Uso de la información del directorio

Los datos del directorio están para que los vecinos contacten a los negocios uno por uno. Copiarlos de forma masiva —a mano o con programas— para armar otra base de datos, revenderlos o mandar publicidad no está permitido. Los buscadores sí pueden indexar el directorio.

## Tus datos personales

Qué datos guardamos, para qué los usamos y qué queda público está explicado en el aviso de privacidad.

Aviso de privacidad

## Cambios a estos términos

Si cambiamos estas reglas, publicamos la versión nueva en esta misma página y actualizamos la fecha de arriba. Si el cambio es importante y tienes un negocio registrado, te avisamos por WhatsApp al menos 15 días antes; si no estás de acuerdo, puedes pedirnos que bajemos tu ficha, sin costo. Los cambios no aplican hacia atrás.

## Ley aplicable

Estos términos se rigen por las leyes federales de México. Para cualquier controversia, las partes se someten a los tribunales competentes de Jojutla, Morelos, sin afectar los derechos que la Ley Federal de Protección al Consumidor da a los consumidores, incluida la posibilidad de acudir a la PROFECO.
```

The standalone line "Aviso de privacidad" is the link to `/aviso-de-privacidad`.

#### Scenario: the published text is the approved one

- **WHEN** what `/terminos` shows is compared with this block
- **THEN** they match paragraph by paragraph

#### Scenario: the terms name the site without a locality

- **WHEN** the resident reads the opening of the terms and the section "Qué es enmirumbo"
- **THEN** the site is "enmirumbo, el directorio de negocios locales", "un directorio de negocios y servicios locales, organizado por municipio", and no locality served by the directory is named

### Requirement: The two legal pages share one template, with tabs between them and an index of their sections (v2)

Added in v2 — source: decision of the product owner, 2026-12-10 (redesign); `base-layout`, "Touch targets, focus, the current place and changing counts are explicit in the markup (v2)". It amends "The legal pages are mobile-first Server Components without client JavaScript" on the links between the two documents and on the reading width. The wording of both texts, their versions, their fingerprints, their addresses, their prerendering and their metadata do not change.

`/aviso-de-privacidad` and `/terminos` MUST render through one template. It shows, in this order:

- the tabs, a `nav` with "Aviso de privacidad" and "Términos y condiciones", links of at least 44px to the two pages, the current one with `aria-current="page"`;
- the document's title as its only `h1`;
- the draft mark, at the top and visible, only while `PENDING_PLACEHOLDERS` holds a placeholder, as today ("Visible placeholders and a draft mark while the responsible party's data is missing");
- the version line of the notice, where it has one;
- an index "En esta página": an ordered list, numbered by the list itself, with one link for each `h2` of the document, in its order, to that section's anchor;
- the text.

Each `h2` keeps its verbatim text and carries a stable `id`, made from its text with the slug rule of the catalogues (`slugOf`). Neither the numbers nor the anchors are part of the text, so the notice keeps its fingerprint and `NOTICE_VERSION` does not change.

From a desktop width, the index is a column beside the text. On a phone it comes before the text. The text is ink, at 17px with a line height of 1.65, at most 720px wide. The page carries no script, and its header is the header outside a locality (`base-layout`).

#### Scenario: the tabs

- **WHEN** a resident opens `/aviso-de-privacidad`
- **THEN** the tabs show "Aviso de privacidad" marked as current and "Términos y condiciones" leading to `/terminos`, each at least 44px tall

#### Scenario: the index

- **WHEN** the privacy notice is opened
- **THEN** "En esta página" lists its sections in order, numbered from 1, the first being "Quién es responsable de tus datos", and each link leads to its section

#### Scenario: the text did not change

- **WHEN** the text of both pages is compared with the verbatim blocks of this specification
- **THEN** it is the same, the notice's fingerprint and version are those of before the redesign, and `test/scripts/legal-texts.test.ts` passes

#### Scenario: the draft mark follows the placeholders

- **WHEN** `PENDING_PLACEHOLDERS` holds at least one placeholder
- **THEN** both pages show the draft mark at the top, above the index, exactly as before the redesign

### Requirement: The registration accepts both reviewed texts

The consent checkbox MUST say "Acepto el aviso de privacidad y los términos y condiciones, y confirmo que soy mayor de edad y que este negocio es mío o que tengo permiso para registrarlo." The unchanged simplified notice MUST be followed by the links "Lee el aviso de privacidad completo" and "Lee los términos y condiciones", to the existing privacy and terms path constants, in the same tab and with the same style and minimum 44px touch area. The server MUST reject an unmarked required checkbox with "Marca la casilla para poder registrar tu negocio"; the error refers to the checkbox accepting both texts. A notice-version mismatch keeps its existing notice-specific error.

#### Scenario: both documents can be read before consent

- **WHEN** the owner reaches consent
- **THEN** they can open either full document without JavaScript and the checkbox accepts both texts and confirms adulthood and authority to register the business
