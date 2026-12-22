# Spec: business-registration

## Requirements

### Requirement: Public registration page on a single screen

The site MUST have a public registration page, reachable from the home page, with a single form on a single screen (no steps, no wizard, no account or password, PRD §6.1). The page MUST use the global layout and MUST be correct at a 390px viewport with no horizontal scroll.

#### Scenario: the owner reaches registration from the home page

- **WHEN** a business owner opens the home page on their phone and taps "Registra tu negocio gratis"
- **THEN** they land on the registration page and see the complete form on a single screen, with the site header and footer

#### Scenario: mobile-first at 390px

- **WHEN** the registration page is opened in a viewport 390px wide
- **THEN** all fields, labels and the submit button are fully visible and usable, with no horizontal scroll, and every tappable control is at least 44px in its smaller dimension

### Requirement: Required and optional form fields

The form MUST ask for the 5 required fields of PRD §6.1 — business name, category (closed list of the 8 in the catalogue), 10-digit WhatsApp, zone (closed catalogue list with an "Otra" option + free text) and a consent checkbox — and MUST offer as optional: "¿Qué ofreces?" (max. 200 characters), "¿Haces entregas o vas a domicilio?" (yes/no), landline phone, address or directions, opening hours, Facebook link and **one photo of the business**. The optional fields MUST be visibly marked as optional. The visible labels MUST be, literally: "¿Cómo se llama tu negocio?", "¿A qué se dedica?", "Tu WhatsApp (10 dígitos)", "¿En qué colonia estás?", "¿Qué ofreces? (opcional)", "¿Haces entregas o vas a domicilio? (opcional)", "Teléfono fijo (opcional)", "Dirección o referencias (opcional)", "Horario (opcional)", "Link de tu Facebook (opcional)" and "Foto de tu negocio (opcional)".

AMENDED (amendment approved by the founder, visual review batch 2): the "Horario (opcional)" field MUST be explained with an example written the way a business talks, not with a calendar abbreviation. Its example text inside the field MUST be literally "Lunes a sábado de 9 de la mañana a 7 de la tarde", and below the field the literal help line MUST always be visible: "Escríbelo como se lo dirías a un cliente: 'L-S 9am-7pm', 'Todos los días de 8 a 8', 'Solo fines de semana'." The field remains free text: neither the example nor the help imposes a format, and the server does not reject any opening hours because of how they are worded.

#### Scenario: the opening-hours example reads the way a business would say it

- **WHEN** the owner reaches the "Horario (opcional)" field
- **THEN** inside the field they see the example "Lunes a sábado de 9 de la mañana a 7 de la tarde" and below it the help "Escríbelo como se lo dirías a un cliente: 'L-S 9am-7pm', 'Todos los días de 8 a 8', 'Solo fines de semana'."

#### Scenario: the opening hours remain free text

- **WHEN** the owner writes their opening hours in other words (for example "Solo fines de semana")
- **THEN** the registration is saved with that text as is, with no error and no reformatting

#### Scenario: empty form on open

- **WHEN** the owner opens the registration page
- **THEN** they see the 5 required fields and the 7 optional ones (including the photo), with the optional ones identified as such, with no error message and no prefilled field

#### Scenario: closed catalogue lists

- **WHEN** the owner opens the category list and the zone list
- **THEN** they see the 8 categories and the 21 zones of the catalogue, plus the "Otra" option at the end of the zones

#### Scenario: registration with required fields only

- **WHEN** the owner fills in only the 5 required fields and submits
- **THEN** the registration is saved, the optional fields stay empty and the card has no photo

### Requirement: The "¿Qué ofreces?" example adapts to the chosen category

The "¿Qué ofreces?" field MUST show, inside the field, an example of keywords that changes according to the selected category (PRD §6.1 and §6.5). Each of the 8 categories MUST have its example; for "Servicios del hogar" the example MUST be literally "ej. plomería, destape de drenajes, bombas de agua" and for "Clubes y escuelas deportivas" it MUST be literally "ej. futbol infantil 6-12 años, entrenamientos martes y jueves". While no category is chosen a generic example MUST be shown.

#### Scenario: home services example

- **WHEN** the owner chooses the category "Servicios del hogar"
- **THEN** the "¿Qué ofreces?" field shows the example "ej. plomería, destape de drenajes, bombas de agua"

#### Scenario: sports example

- **WHEN** a club chooses the category "Clubes y escuelas deportivas"
- **THEN** the "¿Qué ofreces?" field shows the example "ej. futbol infantil 6-12 años, entrenamientos martes y jueves"

#### Scenario: the example changes when the category changes

- **WHEN** the owner changes the category from "Servicios del hogar" to another category
- **THEN** the field's example updates to that of the new category without reloading the page and without erasing what they already wrote

### Requirement: The photo field explains the PRD §6.1 policy and opens the phone gallery

The form MUST offer an optional photo field, for a single image, that opens the gallery on a phone (a file field that declares it accepts images). Next to the field, as help text visible before choosing the file, the photo policy of PRD §6.1 MUST appear in plain Spanish, with the literal text: "Una foto de tu local, de tus productos o de tu trabajo. Que no salgan personas que se puedan reconocer. Máximo 5 MB (JPG, PNG o WebP); nosotros la comprimimos para que cargue rápido." The field MUST have an associated label and a tappable area of at least 44px.

The form MUST also include a checkbox with the literal text "Dejar mi ficha sin foto", always visible and with the same text for anyone who opens the form: on a new registration it changes nothing, and on a resubmission after a rejection it is what allows removing the photo that was already there (see the requirement "Resubmission after a rejection allows changing or removing the photo"). The form MUST NOT reveal, neither with that text nor with any other hint, whether the number being entered already had a card.

AMENDED (redesign, EMR-TBD): the registration no longer offers "Dejar mi ficha sin foto" ("The registration has no "Dejar mi ficha sin foto", and a resubmission keeps only the photo it sends (v2)"); the paragraph above and the scenario on the checkbox below no longer apply to it. The edit form and the panel's rectification keep the checkbox, and the registration's photo field is still the same for everyone.

#### Scenario: choosing a photo from the phone

- **WHEN** the owner taps the "Foto de tu negocio (opcional)" field on their phone
- **THEN** the image picker of their gallery opens, they can choose a single photo and they see above the field the policy "Una foto de tu local, de tus productos o de tu trabajo. Que no salgan personas que se puedan reconocer. Máximo 5 MB (JPG, PNG o WebP); nosotros la comprimimos para que cargue rápido."

#### Scenario: registering without a photo

- **WHEN** the owner submits the form without choosing any photo
- **THEN** the registration is saved all the same, without a photo and without any error message for that field

#### Scenario: the remove-photo checkbox is the same for everyone

- **WHEN** two different people open the form, one with a number that has no card and another with a number whose card was rejected
- **THEN** both see exactly the same photo field and the same "Dejar mi ficha sin foto" checkbox, with no difference that gives away that one of them already had a card

### Requirement: The server normalizes and validates the WhatsApp to 10 digits

The server MUST normalize the WhatsApp before validating it and before touching the database: it discards spaces, hyphens, dots and parentheses, and removes the country prefix (`+52`, `52` or `521`) when doing so leaves exactly 10 digits. The stored value MUST always be the 10-digit one, so that the "one card per number" uniqueness (PRD §6.1) cannot be bypassed by writing the same number in another format. If after normalization there are not exactly 10 digits, the submission MUST be rejected with the message "Revisa tu número de WhatsApp: deben ser 10 dígitos".

#### Scenario: variants of the same number are saved the same way

- **WHEN** the WhatsApp is submitted as "+52 771 123 4567", as "771-123-4567" or as "7711234567"
- **THEN** in all three cases the stored number is "7711234567"

#### Scenario: number with fewer than 10 digits

- **WHEN** the owner submits an 8-digit WhatsApp
- **THEN** nothing is saved and they see the message "Revisa tu número de WhatsApp: deben ser 10 dígitos" next to that field

#### Scenario: text that is not a number

- **WHEN** the owner submits in the WhatsApp field a text without enough digits (for example "no tengo" or "771 123 45")
- **THEN** nothing is saved and they see the same error message next to that field

#### Scenario: normalization happens even if the browser does not validate

- **WHEN** the submission reaches the server directly without going through browser validation
- **THEN** the server applies the same normalization and rejection

### Requirement: The server validates every field and returns per-field errors in Spanish

The server MUST validate every received field, without trusting browser validation: required fields cannot be empty, the category and the zone MUST exist in the catalogue, "¿Qué ofreces?" cannot exceed 200 characters, the Facebook link is only accepted if it starts with `http://` or `https://` (any other scheme is rejected, including `javascript:` or `data:`), the photo MUST meet what the requirement "The server only accepts the photo if it is a real image of at most 5 MB" demands, and every free-text field has a maximum length. The messages MUST be shown next to the corresponding field, in clear Spanish, and the form MUST keep what the owner had already entered. The error texts MUST be, literally: "Escribe el nombre de tu negocio", "Elige una categoría", "Revisa tu número de WhatsApp: deben ser 10 dígitos", "Elige tu colonia", "Escribe el nombre de tu colonia", "Marca la casilla para poder registrar tu negocio", "Deja esto en 200 caracteres o menos", "El link de Facebook debe empezar con http:// o https://" and "El aviso de privacidad cambió mientras llenabas esto. Léelo otra vez y vuelve a marcar la casilla."

AMENDED (amendment approved by the founder, visual review batch 2): the **landline phone** MUST be validated on the server, not just rely on the phone keyboard. Only digits and the separators people use when writing a phone number —space, hyphen, parentheses and `+`— are accepted, and there MUST be at least one digit. Any other content (letters, "no tengo", an email address, a dial string) MUST be rejected with the literal message "Revisa el teléfono fijo: escribe solo números (puedes usar espacios, guiones o paréntesis)" next to that field, without saving anything. The field MUST ask for the phone keyboard on a phone (not the pure numeric one, which does not offer the separators). What is entered is saved exactly as the owner wrote it: this rule decides what gets in, not how it looks afterwards — the public card still shows "Teléfono: &lt;texto&gt;" for what cannot be dialed, with no change at all.

When a submission is rejected, the form MUST come back with all the entered values except two exceptions, which the owner has to supply again: the consent checkbox and **the photo**, because no browser repopulates a file field for security reasons. If the rejected submission carried a photo, the form MUST say so next to the field with the literal text "Tu foto no se quedó guardada: vuelve a elegirla antes de enviar." and MUST NOT keep the file on the server in the meantime.

#### Scenario: empty required fields

- **WHEN** the owner submits the form without filling in anything
- **THEN** nothing is saved and they see an error message next to each missing required field, with focus on the first one

#### Scenario: "¿Qué ofreces?" too long

- **WHEN** the owner submits 250 characters in "¿Qué ofreces?"
- **THEN** nothing is saved and they see "Deja esto en 200 caracteres o menos" next to that field

#### Scenario: Facebook link with a disallowed scheme

- **WHEN** the owner submits as Facebook link something that does not start with http:// or https:// (for example "javascript:alert(1)" or "facebook.com/minegocio")
- **THEN** nothing is saved and they see "El link de Facebook debe empezar con http:// o https://" next to that field

#### Scenario: landline phone with letters

- **WHEN** the submission reaches the server directly (without going through the browser) with "no tengo" or "llámame al celu" in the landline phone
- **THEN** nothing is saved and they see "Revisa el teléfono fijo: escribe solo números (puedes usar espacios, guiones o paréntesis)" next to that field

#### Scenario: landline phone with separators

- **WHEN** the owner writes their phone as "(775) 123-45-67" or "+52 775 123 4567"
- **THEN** the registration is saved with that text as is, with no error

#### Scenario: landline phone without a single digit

- **WHEN** the submission carries in the landline phone only separators (for example "()" or "--")
- **THEN** nothing is saved and they see the same message next to that field

#### Scenario: category or zone outside the catalogue

- **WHEN** the submission carries a category or zone identifier that does not exist in the catalogue
- **THEN** the registration is rejected and no business is created

#### Scenario: what was entered is not lost

- **WHEN** the submission is rejected because of a validation error
- **THEN** the form is shown again with all the values the owner had written (including category, zone and optional fields), except the consent checkbox and the photo, which must be supplied again

#### Scenario: the photo has to be chosen again

- **WHEN** the owner submits the form with a photo and the submission is rejected because another field has an error
- **THEN** they see "Tu foto no se quedó guardada: vuelve a elegirla antes de enviar." next to the photo field, the field appears empty and no file from that submission was saved on the server

### Requirement: The server only accepts the photo if it is a real image of at most 5 MB

The server MUST accept the photo only if it weighs 5 MB or less and if its **content** is really a JPG, PNG or WebP image that can be opened, without trusting the file extension or the type declared by the browser (PRD §6.1: "máx. 5 MB de entrada"). It MUST reject, with the same criterion, files that are not images, vector images (SVG) and images whose dimensions exceed 40 megapixels, which are the cheap way to bring down the server with a small file. If the submission carries more than one photo file, the system MUST keep the first image and discard the rest: a card has a single photo.

Image processing MUST happen **after** the honeypot field, the per-IP quota and the validation of the rest of the fields: a submission blocked by those defenses MUST NOT cost the server a single byte of image processing nor leave any file behind. The messages MUST be shown next to the photo field and be, literally: "Esa foto pesa más de 5 MB. Sube una más ligera." when it exceeds the size, "No pudimos leer esa foto. Sube una imagen JPG, PNG o WebP." when the content is not one of those images (including SVG and disguised files) or when it is too large in pixels, and "No pudimos preparar tu foto. Intenta con otra." if processing fails because of a server problem. No message MUST include technical details about the file or the error.

#### Scenario: photo over 5 MB

- **WHEN** the owner uploads a 6 MB photo
- **THEN** no business and no file is saved, and they see "Esa foto pesa más de 5 MB. Sube una más ligera." next to the photo field

#### Scenario: file disguised as an image

- **WHEN** someone submits as a photo a file named `foto.jpg` whose content is HTML, a PDF or an executable
- **THEN** no business and no file is saved, and they see "No pudimos leer esa foto. Sube una imagen JPG, PNG o WebP."

#### Scenario: SVG rejected

- **WHEN** someone submits an SVG (even if the browser declares it as `image/svg+xml`)
- **THEN** it is rejected with "No pudimos leer esa foto. Sube una imagen JPG, PNG o WebP." and at no point is that content stored or served

#### Scenario: huge image in pixels

- **WHEN** someone submits a PNG of a few megabytes but of 100 megapixels
- **THEN** the server rejects it with the same unreadable-photo message, without running out of memory and without taking longer than a normal submission

#### Scenario: the bot does not pay for processing

- **WHEN** a submission arrives with the honeypot field filled in or from an IP with no quota, with a 5 MB photo attached
- **THEN** no image is processed, no file is left stored and the response is the one that the anti-abuse requirement already defines for that case

#### Scenario: several files in the same submission

- **WHEN** a submission carries three files in the photo field
- **THEN** the card ends up with a single photo and no file is stored for the other two

### Requirement: Image work has a ceiling, and what does not fit is turned away with a message, not queued

The 5 MB cap bounds the bytes that arrive, not the work they trigger: a _valid_ image of almost 40 megapixels can weigh little over 100 KB and cost tens of MB of memory when opened, so a well-formed submission that passes all the earlier defenses could bring down the server through accumulation. Therefore the system MUST limit how many photos it **opens** at the same time, with a fixed and small cap, independent of how many requests arrive. A submission that arrives when the cap is busy MUST NOT wait for its turn or be queued: it MUST be rejected immediately, next to the photo field, with the literal text "Estamos recibiendo muchas fotos, intenta de nuevo en un momento", keeping everything the owner had entered and leaving neither a card nor files behind. We prefer asking a person to retry in a minute over leaving the directory down for the whole town.

That cap MUST cover **only the part that opens the original image**, which is the one that spends memory in proportion to what the client sent. The later compression —which works on a size already bounded by the system— MUST NOT occupy one of those slots: if it did, a handful of deliberately hard-to-compress photos, sent at a rate of one per second, would leave the photo field unusable for everyone in a sustained way, and that is no longer "a traffic spike, try in a moment" but a cheap denial of service. Rejection due to the cap MUST be an occasional notice during a real spike, not the normal state of the form.

The same photo MUST NOT be opened more than once to produce its two variants: the second is derived from the work already done. That way the cost of a submission does not grow with the number of sizes or with compression retries.

The megapixel cap stays at 40: it is what lets through a phone photo taken in its highest-resolution mode that still fits in 5 MB, and lowering it would reject legitimate photos without closing the problem —what closes it is the simultaneous-work cap, because concurrency is the dimension that was not bounded—.

#### Scenario: more photos arrive than fit at once

- **WHEN** more submissions with a photo arrive at the same time than the server processes at once
- **THEN** those that fit are processed normally and the rest receive "Estamos recibiendo muchas fotos, intenta de nuevo en un momento" next to the photo field, without waiting for their turn

#### Scenario: what the turned-away person wrote is not lost

- **WHEN** a submission is rejected because the server was busy processing other photos
- **THEN** the form comes back with everything that had been entered (except the photo, which no browser repopulates), no card was created and no file was stored

#### Scenario: the work per photo is not multiplied

- **WHEN** the server processes a photo and produces its listing-card and card variants
- **THEN** the image is opened only once, and both variants come out of that single piece of work

#### Scenario: hard-to-compress photos do not block the form

- **WHEN** someone sustains one submission per second with photos made on purpose to be costly to compress
- **THEN** a resident who uploads their photo in that same period uploads it just the same, without receiving the "estamos recibiendo muchas fotos" notice

### Requirement: The photo is stored compressed, without metadata and with a server-generated reference

Every accepted photo MUST be stored **processed by the server** (PRD §6.1: "comprimida en el servidor"; ADR-006: variants generated on upload): the system MUST produce one variant for the listing card and another for the card, resized and compressed, and MUST discard the original file. The result MUST NOT keep any image metadata: in particular, no stored or served variant MUST include EXIF with GPS coordinates, device make or capture date, because the phone's location is personal data that PRD §8 does not publish even when the business gives its address.

The system MUST store on the card an **internal reference generated by the server** (an opaque key that cannot be guessed from the business or its name). No value sent by the client MUST be able to set or alter that reference, just as happens with the status, the origin and the consent record. The files MUST live outside the repository and outside version control (ADR-006), in whatever photo storage the system has configured; the observable behavior MUST NOT depend on which storage that is. If the registration or resubmission is not saved (database error, duplicate number, card already resolved), the newly written file MUST be deleted: no failed submission MUST leave orphan files.

#### Scenario: the photo is served compressed and in two sizes

- **WHEN** the owner registers their business with a 4 MB photo taken with the phone
- **THEN** the card ends up with a stored photo in two variants —one for the listing card and one for the card—, both much lighter than the original, and the original file is not kept anywhere

#### Scenario: the phone location is neither published nor stored

- **WHEN** the owner uploads a photo that carries EXIF with GPS coordinates and phone model
- **THEN** none of the stored or served variants contains those coordinates or any other image metadata

#### Scenario: the client cannot set the photo reference

- **WHEN** a submission includes extra fields that try to set the photo reference (for example an external URL, a `data:` or an invented internal path)
- **THEN** those values are ignored and the card ends up with the reference generated by the server, or without a photo if none was uploaded

#### Scenario: no orphan files when the registration fails

- **WHEN** a submission with a photo is rejected at the end because that number already has a card or because the database fails to save
- **THEN** no file from that submission is left stored

### Requirement: One card per WhatsApp number

If the normalized WhatsApp already has a card in status `in_review` or `published`, the registration MUST be rejected and the form MUST say so with the literal text "Este número ya tiene una ficha registrada. Si es tu negocio, no hace falta registrarlo otra vez: te vamos a pasar por WhatsApp el enlace para editarlo." That message is true from end to end: the management link exists (PRD §6.4), the admin sends it on approval and the public card offers the "Perdí mi enlace" button to request it again (capability `public-directory`). The registration form still carries **no** button or link to edit mode: asking for the link is a conversation with the admin, not a button on an anonymous form.

If the card for that number is in status `rejected`, the submission MUST NOT be treated as a duplicate: the business "puede corregir y volver a enviar" (PRD §6.3). In that case the system MUST update that same card with the data of the new submission, return it to `in_review`, set to null the date and reason of the previous rejection (otherwise the 90-day purge of rejected records would take away a record that is already back in the queue) and restart the waiting clock, so that the admin panel's 48-hour indicator counts from the resubmission.

The consent record is the exception: neither the date (`consentedToNoticeAt`) nor the accepted version (`consentedToNoticeVersion`) MUST be replaced on resubmission, because they are the LFPDPPP evidence of the data subject and an anonymous form could be getting resubmitted by a third party; the consent checkbox remains required on every submission. When the current version of the notice is **later** than that of the original record, the system MUST record the reacceptance separately: the resubmission date and the current version (`reconsentedToNoticeAt` and `reconsentedToNoticeVersion`), overwriting the previous reacceptance if there was one. In any other case the reacceptance fields MUST NOT be touched: not when the current version is the same as the record's, not when it is **earlier** (a reverted deployment), and not when the original record **has no version** because it predates versioning, which is not comparable with any. Noting a reacceptance in those cases would claim a change that did not happen, or would turn anyone who knows the number into the author of consent evidence on someone else's card. This can only happen on an accepted submission, so the reacceptance always corresponds to a checked checkbox with that text in front of it (see the requirement "Nobody consents to a notice version they did not have in front of them").

The owner MUST see the same thank-you screen as for a new registration. The system MUST NOT reveal to them at any moment that their card was rejected or the reason for the rejection: that data only lives inside the admin panel, and the public form is anonymous (anyone could type someone else's number). The resubmission is still a submission of the public form: it MUST go through the same validations, the honeypot field and the per-IP submission limit, and it MUST NOT be able to alter the origin, the trades, the management link fingerprint or the publication date of the card.

#### Scenario: number with a published card

- **WHEN** the owner submits a WhatsApp that already has a published card
- **THEN** no second business is created and the existing card is not touched, and they see the message "Este número ya tiene una ficha registrada. Si es tu negocio, no hace falta registrarlo otra vez: te vamos a pasar por WhatsApp el enlace para editarlo." next to the WhatsApp field

#### Scenario: number with a card in review

- **WHEN** the owner submits a WhatsApp whose card is still waiting for review
- **THEN** they see the same already-registered-number message and their card in the queue does not change

#### Scenario: registration does not hand out management links

- **WHEN** the owner sees the already-registered-number message
- **THEN** no edit link and no button leading to one appears: only the text

#### Scenario: resubmission after a rejection

- **WHEN** a business whose card was rejected corrects its data and submits the form again with the same number
- **THEN** they see the thank-you screen with the message "¡Gracias! Tu negocio está en revisión. Te contactaremos por WhatsApp para confirmar tus datos antes de publicarlo.", their card ends up with the new data in status `in_review`, with no rejection date or reason, and it appears again in the admin panel queue as newly arrived

#### Scenario: the consent record is not replaced on resubmission

- **WHEN** a rejected card is resubmitted with the consent checkbox checked and the notice is still on the same version
- **THEN** the resubmission is accepted, the card keeps the consent date and version of the original registration, and its reacceptance fields remain empty

#### Scenario: resubmission against a new version of the notice

- **WHEN** a rejected card whose record is from version `1` is resubmitted when version `2` is already current
- **THEN** the original record still says version `1` with its original date, and the card also ends up with the reacceptance: the resubmission date and version `2`

#### Scenario: resubmission of a card that predates versioning

- **WHEN** a card whose record has no registered version is resubmitted
- **THEN** its record remains without a version (none is invented for it) and NO reacceptance is recorded: without a starting version there is nothing to compare against, and the admin panel keeps showing "versión no registrada"

#### Scenario: resubmission after reverting the deployment

- **WHEN** a rejected card whose record is from version `2` is resubmitted when the current version went back to `1`
- **THEN** the resubmission is accepted normally and no reacceptance is noted: the current version is not later than the record's, and recording the opposite would claim a change that did not happen

#### Scenario: the form does not give away the rejection

- **WHEN** someone submits the form with a number whose card was rejected
- **THEN** at no point do they see the rejection reason or any data from the previous card

#### Scenario: the resubmission does not publish itself

- **WHEN** a resubmission includes extra fields such as status `published`, origin `seeded`, trades, publication date or a notice version of their choosing
- **THEN** those values are ignored and the card ends up in `in_review`, with the origin it already had, without new trades, without a publication date and with the original record intact

#### Scenario: the resubmission goes through the same defenses

- **WHEN** a resubmission arrives with the honeypot field filled in, with the IP over quota or with an invalid field
- **THEN** it is treated exactly like any other submission of the form and the rejected card does not change

#### Scenario: duplicate written in another format

- **WHEN** a business already published as "7711234567" tries to register again as "+52 771 123 4567"
- **THEN** the system detects it as the same number and shows the same message, without creating a second card

#### Scenario: race between two simultaneous submissions

- **WHEN** two submissions with the same number arrive almost at the same time and the second one collides with the database uniqueness
- **THEN** the user of the second submission sees the already-registered-number message, not a technical error

### Requirement: Resubmission after a rejection allows changing or removing the photo

Superseded in v2 by The registration has no "Dejar mi ficha sin foto", and a resubmission keeps only the photo it sends (v2) — source: decision of the product owner, 2026-12-10 (redesign).

When a rejected card is corrected and submitted again (PRD §6.3), the submission MUST be able to: upload a new photo, which replaces the previous one; remove the one it had, by checking the "Dejar mi ficha sin foto" checkbox; or leave it as it is, by neither choosing a file nor checking the checkbox. Every time a photo stops being on the card —because it was replaced or because it was removed—, its files MUST be deleted from the storage, not just unlinked from the card (PRD §8: deletion is real). The owner MUST see the same usual thank-you screen and the system MUST NOT tell them anything about the previous rejection or about the photo they had.

#### Scenario: changing the photo on resubmission

- **WHEN** a rejected business submits the form again with a different photo
- **THEN** their card ends up with the new photo, the files of the previous one no longer exist in the storage and they see the usual thank-you screen

#### Scenario: removing the photo on resubmission

- **WHEN** a rejected business submits again checking "Dejar mi ficha sin foto" and without choosing a file
- **THEN** their card ends up without a photo, the files of the one it had no longer exist and they see the usual thank-you screen

#### Scenario: resubmission that does not touch the photo

- **WHEN** a rejected business corrects its opening hours and submits again without choosing a file and without checking the checkbox
- **THEN** their card keeps exactly the same photo it had

#### Scenario: the resubmission with a photo goes through the same defenses

- **WHEN** a resubmission arrives with a 6 MB photo, with the honeypot field filled in or with the IP over quota
- **THEN** it is treated like any other submission of the form: the rejected card does not change, its previous photo stays intact and no new file is left

### Requirement: Consent with a visible simplified notice and a consent record

The form MUST show the simplified privacy notice within the page itself (visible without leaving the form, PRD §6.1 and §8) and a required checkbox with the literal text "Acepto el aviso de privacidad y los términos y condiciones, y confirmo que soy mayor de edad y que este negocio es mío o que tengo permiso para registrarlo." Without that checkbox there MUST be no submission. When saving a new registration, the system MUST record the consent record as a pair set by the server —the timestamp (`consentedToNoticeAt`) and the version of the notice in force at that moment (`consentedToNoticeVersion`)—, never values sent by the client; on the resubmission of a rejected card that record is kept whole and not replaced (see the requirement "One card per WhatsApp number").

The simplified notice MUST warn, in plain language and before the owner checks the box, that if their card is published the business name, the WhatsApp, the landline phone and whatever else they write will be visible to anyone in the directory: without that warning the consent is not informed. The text of the simplified notice MUST be: "Aviso de privacidad (resumen): enmirumbo, el directorio de negocios de Tizayuca, usa los datos que escribes aquí para revisar tu negocio, contactarte por WhatsApp y publicar tu ficha en el directorio. Ojo con esto: si publicamos tu ficha, el nombre de tu negocio, tu WhatsApp, tu teléfono fijo y lo demás que escribas quedan a la vista de cualquiera que entre al directorio, con botones para escribirte o marcarte directo. Publicamos tu colonia, no tu domicilio exacto, salvo que tú escribas la dirección. No vendemos ni compartimos tus datos con nadie más. Puedes pedirnos que corrijamos o borremos tu ficha cuando quieras, por el mismo WhatsApp con el que te contactemos; lo atendemos en máximo 20 días hábiles."

That text is one of the three pieces of the versioned content of the notice (see the capability `legal-pages`): changing it starts a new version, and that is why the rebrand to "EnMiRumbo" went through the same procedure as any other change to the notice.

The consent block MUST also include a visible link to the full privacy notice, with the literal text "Lee el aviso de privacidad completo", pointing to `/aviso-de-privacidad`, with a touch area of at least 44px and in the same tab (it is not an external link). Directly under it, the block MUST include "Lee los términos y condiciones", pointing to `/terminos` through the existing path constant, in the same tab and with the same style and minimum 44px touch area. The phrase "Cuando publiquemos el aviso completo, aquí va a estar el enlace." MUST NOT appear anywhere.

The block MUST also show, before the checkbox, which version of the notice is being accepted, with the literal text "Estás aceptando la versión 3 del aviso de privacidad." (where `3` is the identifier of the current version, read from the same place the notice page reads it: it is not written by hand in two places). The owner MUST NOT have to fill in or choose anything for this: it is text, not a field.

#### Scenario: notice visible without leaving the form

- **WHEN** the owner reaches the consent section
- **THEN** they read the simplified notice on the same screen, without opening another page or downloading anything

#### Scenario: the simplified notice warns that the WhatsApp and the phone become public

- **WHEN** the owner reads the simplified notice before checking the box
- **THEN** they read that, if their card is published, the business name, the WhatsApp, the landline phone and whatever else they write will be visible to anyone who enters the directory, with buttons to write to them or call them directly

#### Scenario: the simplified notice names the site with the current brand

- **WHEN** the owner reads the first line of the simplified notice
- **THEN** it says "Aviso de privacidad (resumen): enmirumbo, el directorio de negocios de Tizayuca, usa los datos que escribes aquí…", with no trace of the previous brand and without the locality attached to the name

#### Scenario: the version is visible before accepting

- **WHEN** the owner reaches the consent checkbox
- **THEN** they read "Estás aceptando la versión 3 del aviso de privacidad." and that version is the same one `/aviso-de-privacidad` shows

#### Scenario: link to the full notice

- **WHEN** the owner wants to read the full notice before accepting
- **THEN** they find in the consent block the link "Lee el aviso de privacidad completo", which opens `/aviso-de-privacidad` in the same tab, and the phrase "Cuando publiquemos el aviso completo, aquí va a estar el enlace." no longer appears anywhere in the form

#### Scenario: link to the terms

- **WHEN** the owner reads the consent block
- **THEN** below the full notice link they find "Lee los términos y condiciones", opening `/terminos` in the same tab with a minimum 44px touch area

#### Scenario: without the checkbox there is no submission

- **WHEN** the owner fills in everything correctly but does not check the checkbox and submits
- **THEN** no business is created and they see "Marca la casilla para poder registrar tu negocio" next to the checkbox

#### Scenario: consent record

- **WHEN** a registration is saved with the checkbox checked
- **THEN** the business ends up with a consent timestamp corresponding to the moment the server processed the submission and with the version of the notice in force at that moment

#### Scenario: the registration links point to pages that exist

- **WHEN** the links of the registration page are reviewed
- **THEN** the only link in the consent block is the one to the full notice and it leads to a route that exists (the site's automatic link check verifies it)

### Requirement: Nobody consents to a notice version they did not have in front of them

The form MUST tell the server which version of the notice it was rendered with, and the server MUST compare it with the version in force when processing the submission. If they do not match —because the notice changed between the owner opening the form and sending it, or because the data did not arrive— the submission MUST NOT be saved: the form MUST be shown again with the new notice, with everything the owner had already entered, with the consent checkbox unchecked and with the literal message "El aviso de privacidad cambió mientras llenabas esto. Léelo otra vez y vuelve a marcar la casilla." next to the checkbox.

The version that is stored MUST always be the one the server has in force, never the one that arrived in the submission: the form's datum only serves to detect the mismatch, just like the status, the origin and the consent date, which the client does not set either. A submission that declares an invented, old or empty version MUST end in that same message, without creating or touching any card. The datum MUST travel in the form's own submission, without client JavaScript.

#### Scenario: the notice changed mid-entry

- **WHEN** the owner opens the form with version `1`, version `2` is deployed and they send the form afterwards
- **THEN** no registration is saved and they see the message "El aviso de privacidad cambió mientras llenabas esto. Léelo otra vez y vuelve a marcar la casilla." next to the checkbox, with their data still in the form and the new notice in view

#### Scenario: retry after the change

- **WHEN** the owner reads the new notice, checks the checkbox again and sends again
- **THEN** the registration is saved normally and its record ends up with version `2`

#### Scenario: invented version in the submission

- **WHEN** a submission arrives declaring a notice version that does not exist, an old one or none
- **THEN** no card is created or modified and whoever sent it sees the same notice-changed message

#### Scenario: the stored version is set by the server

- **WHEN** a valid submission is saved
- **THEN** the version that ends up in the record is the server's current one, even if the submission brought anything else in that field

### Requirement: Zone "Otra" with free text pending normalization

Superseded in v2 by The zone is typed with the locality's zones as suggestions, and a name that is none of them is kept as "Otra" (v2) — source: decision of the product owner, 2026-10-18.

If the owner chooses "Otra" in the zone list, the form MUST ask for the name as free text and that text is required. The registration MUST be saved with the free text and without a catalogue zone, so that the admin normalizes it later (PRD §6.3, Appendix A). If they choose a catalogue zone, the free text MUST be ignored.

#### Scenario: registration with zone "Otra"

- **WHEN** the owner chooses "Otra" and writes "Rinconada del Venado"
- **THEN** the business is saved with that free text and without a catalogue zone, pending normalization

#### Scenario: "Otra" without text

- **WHEN** the owner chooses "Otra" and leaves the free text empty
- **THEN** nothing is saved and they see "Escribe el nombre de tu colonia" next to that field

#### Scenario: catalogue zone with leftover free text

- **WHEN** the submission carries a catalogue zone and also free-text zone
- **THEN** the business is saved with the catalogue zone and without the free text

### Requirement: A successful submission queues the business and shows the thank-you screen

A valid submission MUST create the business in status `in_review` with origin `organic` (the model's default values) and take the owner to the thank-you screen with the literal PRD §6.1 message: "¡Gracias! Tu negocio está en revisión. Te contactaremos por WhatsApp para confirmar tus datos antes de publicarlo." The status, the origin and the consent record —its date and its version— are set by the server: no value sent by the client MUST be able to alter them. Reloading the thank-you screen MUST NOT create a new registration.

#### Scenario: successful registration

- **WHEN** the owner submits the correctly filled form
- **THEN** they see the screen with the message "¡Gracias! Tu negocio está en revisión. Te contactaremos por WhatsApp para confirmar tus datos antes de publicarlo." and the business is saved in status `in_review` with origin `organic`, without trades and unpublished

#### Scenario: the client cannot publish itself

- **WHEN** a submission includes extra fields such as status `published`, origin `seeded`, publication date or a management link fingerprint
- **THEN** those values are ignored and the business ends up in `in_review` all the same, origin `organic`, with no publication date and no management link

#### Scenario: reload after success

- **WHEN** the owner reloads the thank-you screen or returns to it
- **THEN** no additional record is created

#### Scenario: save failure

- **WHEN** saving fails because of a server or database problem
- **THEN** the owner sees the message "No pudimos guardar tu registro. Vuelve a intentarlo en un momento." with their data still in the form, and no technical error detail is shown

### Requirement: Anti-abuse without a captcha on the public form

Superseded in v2 by The registration and edit forms are protected by quotas, honeypot and Turnstile (v2) — source: ADR 0012, PRD §3 (Flow A). Amended on 2026-12-21 (EMR-82) by decision of the product owner. A filled honeypot returns the form with a retry notice and status `400`.

The form MUST be protected against automated submissions without adding friction for the user and without a captcha (PRD §8), by means of: a honeypot field invisible to people, a per-IP submission limit (3 per hour) and an alert recorded in the server log when the day's registrations exceed a plausible threshold. When blocking a submission, the system MUST NOT save anything.

The registration's per-IP limit MUST carry **its own count**, separate from that of any other public surface that uses the same mechanism —today the card's "Reportar" button (PRD §6.3) and the edit mode's change submission (PRD §6.4)—: exhausting the report quota or the edit quota MUST NOT prevent anyone from registering their business, nor MUST exhausting the registration quota prevent anyone from reporting a card or sending their changes. The IP reading policy is the same for all those quotas: only the header that the deployment declares is trusted, and without that configuration no per-IP quota is applied.

#### Scenario: bot that fills the honeypot

- **WHEN** a submission arrives with the honeypot field filled in
- **THEN** no business is created and the form comes back with status `400` and the retry notice defined in "The registration's honeypot and per-IP quota are those of the public forms (v2)"

#### Scenario: per-IP limit

- **WHEN** a fourth submission arrives from the same IP within the same hour
- **THEN** the submission is rejected without saving anything and the user sees "Ya recibimos varios registros desde aquí. Espera un rato y vuelve a intentar."

#### Scenario: alert for daily volume

- **WHEN** the registrations created in the day exceed the configured threshold
- **THEN** an alert is recorded in the server log, without blocking legitimate users

#### Scenario: the honeypot does not bother people

- **WHEN** a resident fills in the form with the keyboard or with browser autofill
- **THEN** the honeypot field stays empty and their submission is processed normally (it is not a focusable field nor announced by screen readers)

#### Scenario: quotas are not shared between surfaces

- **WHEN** from the same IP the report quota for the hour is exhausted and then a valid registration is submitted
- **THEN** the registration is processed normally; and conversely, exhausting the registration quota does not prevent sending a report

### Requirement: Form states and registration accessibility

The form MUST have the four complete states: empty, per-field error, submitting and success. While submitting, the button MUST indicate it is in progress and not allow repeated submissions. Every field MUST have an associated label, errors MUST be associated with the field for screen readers, and the WhatsApp field MUST open the numeric keyboard on a phone.

#### Scenario: submitting state

- **WHEN** the owner taps the submit button with a correct form
- **THEN** the button shows "Enviando..." and stays disabled until the server responds, so that tapping it twice does not create two registrations

#### Scenario: announced errors

- **WHEN** the submission is rejected because of validation errors
- **THEN** each message is associated with its field (the screen reader announces it on focus) and focus is placed on the first field with an error

#### Scenario: numeric keyboard

- **WHEN** the owner taps the WhatsApp field on their phone
- **THEN** the numeric keyboard opens

### Requirement: Registration works without client JavaScript

Superseded in v2 by The registration and edit forms require JavaScript for the anti-bot check and say so (v2) — source: PRD §6.1, ADR 0012.

Submitting the form and all its validation MUST work even if client JavaScript does not load: the only behavior lost without JS is the dynamic example of "¿Qué ofreces?" (which falls back to the generic example) and the "Enviando..." indicator. This keeps the PRD §8 performance budget on 4G. The photo travels in that same form submission: there MUST be no client-side preview, cropping or compression, nor any new JavaScript associated with the photo field.

#### Scenario: submission without JS

- **WHEN** the owner submits the form, with or without a photo, with client JavaScript disabled or not yet loaded
- **THEN** the registration is processed the same on the server and they see the thank-you screen or the per-field errors, as appropriate

#### Scenario: JS limited to the example field

- **WHEN** the registration page's own client JavaScript is reviewed
- **THEN** it corresponds only to the dynamic per-category example and to the button's submitting state, not to the photo field or the rest of the page; the analytics provider's script does not count, because it is a third party's and is injected by the trunk of the public pages (capability `base-layout`)

### Requirement: The registration leaves the card ready for the search

When saving a registration, the server MUST also write the normalized version of the name and of "¿Qué ofreces?" that the search uses (capability `data-model`), with the same normalization function the search uses, so that as soon as the admin publishes the card the resident finds it by typing with or without accents. That value is computed by the server from what the owner entered: no value sent by the client MUST be able to set or alter it, just like the status, the origin and the consent record. The owner MUST NOT see or fill in anything new on the form: the visible registration fields remain exactly the same.

#### Scenario: registration with accents, findable later

- **WHEN** the owner registers "Plomería Güicho" with "destape de drenajes" in "¿Qué ofreces?", and later their card is published
- **THEN** a resident who searches "plomeria" or "plomero" finds that business

#### Scenario: the client cannot set the search text

- **WHEN** a submission includes extra fields that try to set the normalized search text
- **THEN** those values are ignored and the business ends up with the normalized text computed from its real name and its real "¿Qué ofreces?"

#### Scenario: the form does not change for the owner

- **WHEN** the owner opens the registration page
- **THEN** they see the same required and optional fields as always, with no new field related to search

### Requirement: The management link opens the card in edit mode with the same prefilled form

The management link (PRD §6.4) MUST open, at the route `/editar/<token>`, **the same registration form** with the card's current data already filled in: no separate form and no parallel logic. The fields, their literal labels, their per-category examples and their rules are exactly those of the registration. The screen MUST be headed with the literal text "Edita tu ficha", accompanied by the literal phrase "Cambia lo que necesites y lo revisamos antes de publicarlo. Mientras tanto tu ficha sigue como está." and submitted with a button that literally says "Enviar cambios".

The edit MUST NOT ask for consent again: the registration's checkbox block MUST NOT appear, because consent was given at registration and the consent record (`consentedToNoticeAt`) remains in force (PRD §8). In its place the literal note "Tus datos siguen protegidos por el mismo aviso de privacidad que aceptaste al registrarte." MUST be shown with the link "Lee el aviso de privacidad completo" to `/aviso-de-privacidad`. The page MUST be correct at a 390px viewport, with touch areas of at least 44px, and MUST work with client JavaScript disabled, just like the registration.

#### Scenario: the owner opens their link

- **WHEN** the owner of "Plomería Güicho" opens their management link on their phone
- **THEN** they see "Edita tu ficha", the phrase "Cambia lo que necesites y lo revisamos antes de publicarlo. Mientras tanto tu ficha sigue como está.", the form with their name, their category, their WhatsApp, their zone and their optional fields already filled in as they are published, and the button "Enviar cambios"

#### Scenario: the edit does not ask for consent again

- **WHEN** the owner goes through the edit form to the bottom
- **THEN** there is no consent checkbox, they read "Tus datos siguen protegidos por el mismo aviso de privacidad que aceptaste al registrarte." and find the link "Lee el aviso de privacidad completo"

#### Scenario: business with an unnormalized zone "Otra"

- **WHEN** a published business that registered its zone as "Otra" and whose zone the admin has not yet normalized opens its link
- **THEN** the form appears with the "Otra" option chosen and its free text already written, without losing it or inventing a catalogue zone for it

#### Scenario: the edit works without JavaScript

- **WHEN** the owner opens their link and sends their changes with client JavaScript disabled
- **THEN** the submission is processed the same on the server and they see the confirmation or the per-field errors, as appropriate

### Requirement: A token that is not exactly the current one opens nothing and gives nothing away

The link MUST be resolved by looking up the **fingerprint** of the received token, compared in constant time. A nonexistent token, one that was invalidated on regeneration, one altered in a single character, one belonging to a business that is no longer published and a route without a token MUST respond with **exactly the same Spanish 404 page and the same 404 code** as any URL that does not exist: nothing in the response —neither the text, nor a header, nor an appreciable response time— MUST allow distinguishing "this link does not exist" from "this link exists but no longer works".

Because the token travels in the URL, the system MUST close the four known leaks. The edit page and its confirmation MUST declare `noindex, nofollow`; they MUST declare a referrer policy that **does not send the PATH in the `Referer`** —the most that can go out to a destination is the site's origin, never the edit URL; suppressing the whole header is not valid, because it leaves form submissions without an origin and breaks editing without JavaScript— and they MUST NOT open external links. No public page of the site MUST link to an edit URL. The edit-mode screens MUST NOT load the audience meter or any other third-party script, because it would send the path —that is, the secret— to a third party. And the token MUST NEVER be written to the application log, neither whole nor truncated, neither on the happy path nor on failure.

#### Scenario: invented token

- **WHEN** someone opens `/editar/` with an invented string
- **THEN** they see the site's Spanish 404 page, with a 404 code, with no hint as to whether that link ever existed

#### Scenario: token invalidated by a regeneration

- **WHEN** the owner opens the link they had saved after the admin generated a new one
- **THEN** they see exactly the same 404 page as with an invented token, and their public card remains published unchanged

#### Scenario: token of a business that is not published

- **WHEN** the link of a business that is no longer in status `published` is opened
- **THEN** it responds 404, just like an invented link

#### Scenario: the token does not leave in the Referer

- **WHEN** the owner taps, from the edit page, the link to the privacy notice
- **THEN** the request to the destination does not carry the edit URL in the `Referer` header

#### Scenario: the edit page is neither indexed nor linked

- **WHEN** the response of the edit page, that of its confirmation and all the public pages of the site are reviewed
- **THEN** the first two declare `noindex, nofollow` and no public page links to `/editar/...` or mentions a token

#### Scenario: the edit route does not travel to any third party

- **WHEN** the edit page and its confirmation are reviewed with analytics measurement configured
- **THEN** neither loads the provider's script or sends its route to any external destination, while the rest of the site keeps being measured normally

#### Scenario: the token does not appear in the log

- **WHEN** the messages the server writes are reviewed when opening a valid link, when opening an invalid one and when a change submission fails
- **THEN** none contains the token, neither whole nor truncated

### Requirement: Sending the edit does not touch the public card: it creates a pending edit

A valid submission of the edit form MUST NOT modify a single datum of the published card. It MUST create a **pending edit** with what the owner entered, which enters the admin's queue (capability `admin-review`), and take the owner to a confirmation screen with the literal text "¡Gracias! Ya recibimos tus cambios. Los revisamos y en cuanto los aprobemos tu ficha se actualiza. Mientras tanto sigue publicada como está." While the edit waits, the directory MUST keep showing exactly the published version. Reloading the confirmation screen MUST NOT send the changes again. If saving fails because of a server problem, the owner MUST see the literal text "No pudimos guardar tus cambios. Vuelve a intentarlo en un momento." with their data still in the form and without any technical error detail.

#### Scenario: the changes enter review and the card does not move

- **WHEN** the owner of "Estética Lupita" changes their opening hours and their address and taps "Enviar cambios"
- **THEN** they see "¡Gracias! Ya recibimos tus cambios. Los revisamos y en cuanto los aprobemos tu ficha se actualiza. Mientras tanto sigue publicada como está.", a pending edit is left waiting for review, and their public card still shows the previous opening hours and address

#### Scenario: the listing and the search do not find out either

- **WHEN** a business with a pending edit that changes its name appears in the listing of its category and in a search
- **THEN** in both places the published name is shown, not the proposed one

#### Scenario: reloading the confirmation

- **WHEN** the owner reloads the confirmation screen or returns to it
- **THEN** no additional edit is created

#### Scenario: failure saving the changes

- **WHEN** saving the edit fails because of a server or database problem
- **THEN** the owner sees "No pudimos guardar tus cambios. Vuelve a intentarlo en un momento." with their data still in the form, and the published card does not change

### Requirement: The edit goes through the same validations as the registration and cannot set what is not its to set

The server MUST validate and normalize the edit with **the same rules and the same literal messages** as the registration: required fields not empty, category and zone from the catalogue, WhatsApp normalized to 10 digits, "¿Qué ofreces?" at 200 characters or fewer, page link only with `http://` or `https://`, zone "Otra" with required free text, and every free-text field bounded. The errors MUST be shown next to their field and the form MUST keep what the owner had already entered.

If the proposed WhatsApp already has another card in the directory, the submission MUST be rejected with the literal text "Ese número ya está en otra ficha del directorio." next to that field (the check is repeated when the edit is applied, see `admin-review`). An edit submission MUST NOT be able to alter the status, the origin, the trades, the publication date, the registration date, the consent record or the management link fingerprint: those values are not editable and any extra field that tries to set them MUST be ignored. A token MUST NOT be able to edit a business other than its own.

#### Scenario: invalid WhatsApp in the edit

- **WHEN** the owner deletes a digit of their WhatsApp and sends the changes
- **THEN** no edit is saved and they see "Revisa tu número de WhatsApp: deben ser 10 dígitos" next to that field, with the rest of what they wrote intact

#### Scenario: WhatsApp that already has another card

- **WHEN** the owner proposes a number that is already published on another card of the directory
- **THEN** no edit is saved and they see "Ese número ya está en otra ficha del directorio." next to that field

#### Scenario: fields that are not its to set

- **WHEN** an edit submission includes extra fields such as status `published`, origin `seeded`, trades, publication date, consent date or a management token
- **THEN** those values are ignored entirely: the edit saves only enterable fields and, when applied, the business keeps its status, its origin, its trades, its publication date, its consent record and its link

#### Scenario: a token only edits its own card

- **WHEN** a submission arrives with the token of one business and the identifier of another
- **THEN** nothing is saved for the second business and the response does not reveal any of its data

#### Scenario: the edit leaves the card ready for the search

- **WHEN** an edit is applied that changes the name to "Plomería Güicho" and the keywords to "destape de drenajes"
- **THEN** the business's normalized search versions are recomputed by the server, so that a resident who searches "plomeria" finds it

### Requirement: Sending changes when others are already waiting replaces the previous ones

A business MUST be able to have **only one edit waiting for review**. If the owner opens their link when they already have pending changes, the form MUST be prefilled with **what they sent last time** (not with what is published, so they do not have to enter it again) and MUST warn them at the top with the literal text "Ojo: ya tienes cambios esperando revisión. Si mandas otros, estos reemplazan a los anteriores." On submit, the previous edit MUST stop being pending and the new one MUST take its place, with its wait counted from this submission. At no moment MUST two pending edits of the same business remain, not even if two submissions arrive almost at the same time.

#### Scenario: warning when opening with pending changes

- **WHEN** the owner opens their link a day after sending changes that the admin has not yet reviewed
- **THEN** they see "Ojo: ya tienes cambios esperando revisión. Si mandas otros, estos reemplazan a los anteriores." and the form carries what they sent last time, not what is published

#### Scenario: the new changes replace the old ones

- **WHEN** the owner sends a second set of changes
- **THEN** the admin sees a single edit for that business in the queue, with the content of the second submission and with its wait counted from that moment

#### Scenario: two almost simultaneous submissions

- **WHEN** two edit submissions for the same business arrive almost at the same time
- **THEN** exactly one pending edit remains and the owner does not see a technical error

### Requirement: Anti-abuse for edit submissions, with its own quota

Superseded in v2 by The registration and edit forms are protected by quotas, honeypot and Turnstile (v2) — source: ADR 0012. Amended on 2026-12-21 (EMR-82) by decision of the product owner. A filled honeypot returns the form with a retry notice and status `400`.

Edit submission MUST be protected without a captcha and without friction (PRD §8), with: a honeypot field invisible to people and a limit of 3 edit submissions per hour per IP, counted in a **counter of its own**, separate from the registration counter, the card's report counter and the admin panel access attempts counter —exhausting one MUST NOT consume the others—. When blocking a submission, nothing MUST be saved or modified. When the quota is exhausted, the owner MUST see the literal text "Ya recibimos varios cambios desde aquí. Espera un rato y vuelve a intentar."

#### Scenario: per-IP limit

- **WHEN** a fourth edit submission arrives from the same IP within the same hour
- **THEN** the submission is rejected without saving anything and whoever sent it sees "Ya recibimos varios cambios desde aquí. Espera un rato y vuelve a intentar."

#### Scenario: the honeypot field

- **WHEN** an edit submission arrives with the honeypot field filled in
- **THEN** no edit is saved and the form comes back with status `400` and the retry notice defined in "The edit's honeypot and per-IP quota are those of the public forms (v2)"

#### Scenario: the quotas do not get in each other's way

- **WHEN** an owner exhausts their edit quota and from that same IP someone registers a new business
- **THEN** the registration is processed normally, because the counters are independent

### Requirement: The registration funnel is measured with the views of its two screens

Amended on 2026-10-18 (EMR-45) by decision of the product owner: this requirement wins over the event "registration submitted" that `base-layout` and ADR 0014 declared, which is removed (`base-layout`, "Two product events and the no-results tag are recorded, only in production (v2)"; ADR 0014, amended). In v2 the two screens are those of each locality, `/{estado}/{municipio}/registro` and `/{estado}/{municipio}/registro/gracias` ("The registration page of a locality lives under it, and lands on its thank-you page (v2)"), so the conversion is read per locality, and the exact number of registrations per locality and category is counted in the database.

The events "formulario iniciado" and "formulario enviado" of PRD §9 MUST be measured with the page views of `/registro` and `/registro/gracias`, without adding our own JavaScript, without instrumenting the "Enviar" button and without any extra event. The button is deliberately not instrumented: a click on "Enviar" with validation errors is not a registration, and counting it would inflate the PRD §10 conversion ("% de registros completados sin ayuda", read as views of `/registro/gracias` divided by views of `/registro`). The thank-you screen is a proxy for conversion, not the accounting count of registrations: the exact number of registered businesses lives in the database.

#### Scenario: successful registration

- **WHEN** a business owner fills in the form correctly and sends it, with measurement configured
- **THEN** one view of `/registro` and one view of `/registro/gracias` are recorded, which is what counts as a conversion

#### Scenario: a submission with errors does not count as a conversion

- **WHEN** the owner sends the form with one field wrong and sees the per-field errors
- **THEN** they stay on `/registro`, no view of `/registro/gracias` is recorded and no "enviado" event is sent

#### Scenario: no instrumentation on the button

- **WHEN** the registration form is reviewed
- **THEN** the "Enviar" button carries no event attribute or JavaScript added for measuring, and the form keeps working without client JavaScript

### Requirement: No form data travels to the measurement

Nothing the owner writes in the registration —business name, WhatsApp, phone, zone, address, opening hours or the text of "¿Qué ofreces?"— MUST reach the analytics provider, neither as an event property nor inside a URL. The two registration screens MUST keep living at URLs without parameters, and the per-field errors MUST keep being shown at the same URL `/registro`, so that the only information that leaves the site is that someone viewed those two screens. Amended on 2026-12-21 (EMR-82) by decision of the product owner. A refused registration stays on the form and records no thank-you page view.

#### Scenario: the registration URLs carry no data

- **WHEN** the owner goes through the form, makes a mistake, corrects it and ends on the thank-you screen
- **THEN** the only routes that travel to the provider are `/registro` and `/registro/gracias`, with no query string and none of their data

#### Scenario: a submission blocked by the honeypot

- **WHEN** a registration arrives with the honeypot field filled in
- **THEN** the form comes back with a retry notice, there is no visit to `/registro/gracias`, and the count of saved registrations comes from the database

### Requirement: The zone options come from the active locality (v2)

Added in v2 — source: ADR 0006, PRD §3 (Flow A). Amended on 2026-10-18 by EMR-39 and the decision of the product owner of that date: the field that offers the zones is designed ("The zone is typed with the locality's zones as suggestions, and a name that is none of them is kept as "Otra" (v2)"): the zones are suggestions of a text field, there is no option "Otra" to choose, and a submission names a zone by its name, so a zone of another locality is kept as free text instead of being an error. Amended on 2026-10-18 (EMR-74) by decision of the product owner: the zones are the options of a select, grouped by postal code and narrowed by the postal code the business types ("The zone is chosen from the zones of the postal code the business types, or written when it does not appear (v2)"), and a submission names a zone by its slug, so a zone of another locality, or a hidden one, is again no zone the form offers, and an error.

The registration page of a locality MUST offer as zones the visible zones of that locality, and nothing else: no zone of another locality and no hidden zone. A business MUST be created in the locality of the page where it registered.

This replaces the zones of the scenario "closed catalogue lists" of "Required and optional form fields": the list is not the prototype's 21 zones but the visible zones of the locality (Tizayuca has 105, from SEPOMEX), offered as the options of the zone select, grouped by postal code.

#### Scenario: options

- **WHEN** an owner opens the registration page of Tizayuca
- **THEN** the zone select offers the visible zones of Tizayuca, grouped by postal code, and no zone of another locality or hidden zone

#### Scenario: a zone of another locality

- **WHEN** a submission to the registration of Tizayuca carries the slug of a zone of another locality, or of a hidden zone of Tizayuca, or a zone's identifier
- **THEN** nothing is saved, and the zone says "Elige tu colonia"

#### Scenario: the locality of the new business

- **WHEN** a valid registration is submitted on the page of Tizayuca
- **THEN** the business is saved with the locality of Tizayuca

### Requirement: The registration and edit forms are protected by quotas, honeypot and Turnstile (v2)

Added in v2 — source: ADR 0012, PRD §3 (Flow A), PRD §7. Amended on 2026-10-18 by EMR-42 and the decision of the product owner of that date: for the registration, Turnstile, its kill switch and the test keys are settled in "Turnstile is checked on the server, fails closed and has a switch in the database (v2)", and the alert of the daily threshold in "The daily registrations alert goes out once per local day (v2)"; the edit form (EMR-43) follows them with its own action. Amended on 2026-10-18 by EMR-43 and the decision of the product owner of that date: for the edit, the honeypot and the quota are settled in "The edit's honeypot and per-IP quota are those of the public forms (v2)", and Turnstile in "The edit form uses Turnstile with its own action, and without JavaScript says so while it is on (v2)". Amended on 2026-12-21 (EMR-82) by decision of the product owner. A filled honeypot returns the form with a retry notice and status `400`.

Both forms MUST be protected without a login and with the following controls, all of which MUST run before any image is opened and MUST save nothing when they block a submission: (1) an invisible honeypot field, trimmed before it is checked, where a whitespace-only value counts as empty; (2) a per-IP quota of 3 submissions per hour for registrations and 3 per hour for edits, each with its own counter, separate from the counters of reports, search and SMS; (3) Cloudflare Turnstile in managed mode, whose token MUST be validated on the server, and a submission without a valid token MUST be rejected. Turnstile MUST be on from day one behind a kill switch that turns it off without a deploy. Local and CI runs MUST work with Turnstile's test keys without network. The registration MUST also alert the admin when the registrations of a day exceed the threshold configured for the locality.

#### Scenario: honeypot filled in a registration

- **WHEN** a registration arrives with the honeypot filled
- **THEN** the server refuses it before opening a database connection for the submission, and the form comes back with status `400`, the draft and the retry notice

#### Scenario: honeypot with only spaces

- **WHEN** a registration or edit arrives whose honeypot has only whitespace
- **THEN** the honeypot counts as empty and the submission is processed normally

#### Scenario: honeypot filled in an edit

- **WHEN** an edit arrives with the honeypot filled
- **THEN** after resolving the link, the server refuses it and the form comes back with status `400`, the draft and the retry notice

#### Scenario: registration quota

- **WHEN** a fourth registration from the same IP arrives within the same hour
- **THEN** it is rejected without saving anything and the owner sees "Ya recibimos varios registros desde aquí. Espera un rato y vuelve a intentar."

#### Scenario: edit quota

- **WHEN** a fourth edit from the same IP arrives within the same hour
- **THEN** it is rejected without saving or changing anything and the owner sees "Ya recibimos varios cambios desde aquí. Espera un rato y vuelve a intentar."

#### Scenario: independent counters

- **WHEN** an IP exhausts its registration quota and then submits an edit, a report or a search
- **THEN** those are processed normally, and the other way round

#### Scenario: daily threshold alert

- **WHEN** the registrations created in the day exceed the threshold configured for the locality
- **THEN** the admin is alerted and legitimate users are not blocked

#### Scenario: a valid Turnstile token

- **WHEN** a valid submission arrives with a valid Turnstile token
- **THEN** it is processed normally

#### Scenario: a missing or invalid token

- **WHEN** a submission arrives with no token, an invalid token or an expired token
- **THEN** it is rejected, nothing is saved, no image is opened and no file is left

#### Scenario: the kill switch

- **WHEN** the kill switch is set to off without a new deploy
- **THEN** the forms no longer show the widget and accept submissions without a token, and the honeypot and the quotas keep working

#### Scenario: test keys

- **WHEN** the forms are tested locally or in CI with Turnstile's test keys
- **THEN** the validation runs without network access

#### Scenario: only the forms that need it

- **WHEN** the report form and the search are reviewed
- **THEN** neither includes Turnstile

### Requirement: The registration and edit forms require JavaScript for the anti-bot check and say so (v2)

Added in v2 — source: PRD §6.1, ADR 0012. Amended on 2026-10-18 by EMR-42 and the decision of the product owner of that date: the forms require JavaScript while Turnstile's switch is on, and the registration's message and behaviour are settled in "Without JavaScript the registration says so and cannot be sent while Turnstile is on (v2)"; with the switch off they work without JavaScript. Amended on 2026-10-18 by EMR-43 and the decision of the product owner of that date: the edit's message and behaviour are settled in "The edit form uses Turnstile with its own action, and without JavaScript says so while it is on (v2)".

The registration and edit forms require client JavaScript, because the anti-bot check runs in the browser. This is the single exception to the rule that the site works without JavaScript. When JavaScript is missing, the page MUST say so plainly in Spanish, and the form MUST NOT be submittable. Listings, filters, pagination, search, legal pages and the whole admin panel keep working with server HTML only.

#### Scenario: no JavaScript

- **WHEN** an owner opens the registration or the edit page with JavaScript disabled
- **THEN** the page shows a plain Spanish message that the form needs JavaScript, and the form cannot be submitted

#### Scenario: with JavaScript

- **WHEN** an owner opens the same pages with JavaScript enabled
- **THEN** the message is not shown and the form can be submitted

#### Scenario: the rest of the site

- **WHEN** a resident uses a listing, a filter, the pagination, the search and the legal pages with JavaScript disabled
- **THEN** all work the same

### Requirement: Photos are stored as two WebP sizes in R2 under opaque keys (v2)

Added in v2 — source: ADR 0011, PRD §6.8. Amended on 2026-10-18 by EMR-35 and the decision of the product owner of that date: the bucket is the environment's public media bucket, and the objects, their sizes and their caching are the ones the directory serves. Amended on 2026-10-18 by EMR-40 and the decision of the product owner of that date: the message of a failure while transforming, and the original is opened once, into a working copy from which both sizes are cut ("Photos are uploaded through the Images binding, within a ceiling of work (v2)").

The Worker MUST validate the type and size of the uploaded photo and transform it with the Images binding, opening the original once, into two WebP sizes (card and full) with the metadata stripped. Only those two files MUST be stored, in the public media bucket of the environment (`deployment`, "Public media live in R2, in one bucket for production and one for dev and stage (v2)"), under the opaque photo key the server generates (`data-model`, "A photo key is 24 characters of the identifier alphabet, and names two objects under `photos/` (v2)"): `photos/<photo key>/card.webp`, 400×400, the listing card's, and `photos/<photo key>/full.webp`, 1200×900, the card's, each within the weight of `public-directory`, "Photo weight does not break the 4G budget", with the media type `image/webp` and `Cache-Control: public, max-age=31536000, immutable`. The original MUST NOT be kept. This replaces the storage described in "The photo is stored compressed, without metadata and with a server-generated reference" only as to the format and the store.

#### Scenario: what is stored

- **WHEN** an owner registers with a photo
- **THEN** the bucket holds exactly two WebP objects for it, under opaque keys, and no original

#### Scenario: no metadata

- **WHEN** the photo uploaded carries EXIF with GPS coordinates
- **THEN** neither stored object carries any metadata

#### Scenario: a failure while transforming

- **WHEN** the transformation fails
- **THEN** the owner sees "No pudimos procesar tu foto. Intenta con otra o envía tu registro sin foto." next to the photo field, no business is created and no object remains in the bucket

### Requirement: The registration page of a locality lives under it, and lands on its thank-you page (v2)

Added in v2 — source: ADR 0007, ADR 0019, EMR-39; `public-directory`, "The report form posts to its own address, which names the card (v2)", whose pattern every public form follows. It takes the place of the prototype's `/registro` and `/registro/gracias` at the root, and amends "No form data travels to the measurement" on the address of the answer with errors. Amended on 2026-10-18 by EMR-42: the answer refused by Turnstile (`403`), and the form needs JavaScript while Turnstile is on. Amended on 2026-10-18 by EMR-40: the statuses of the photo's answers (`413`, `502`, `503`). Amended on 2026-12-21 (EMR-82) by decision of the product owner. Only a saved submission redirects to confirmation. An unexpected failure uses the general error page in `base-layout`.

The registration form of a locality is `/{estado}/{municipio}/registro`, and its thank-you page `/{estado}/{municipio}/registro/gracias`; both segments are reserved (`data-model`, "The slugs of the catalogues do not produce ambiguous URLs at the root of a locality (v2)"). The page MUST be headed with the literal text "Registra tu negocio gratis" as its only `h1`, followed by the literal phrase "Llena este formulario en un par de minutos, sin cuenta ni contraseña. En cuanto lo revisemos, te contactamos por WhatsApp.", and then the form. The form page may be indexed: it declares its own address as canonical, its title is "Registra tu negocio gratis en {municipio}", its description "Registra gratis tu negocio de {municipio} en enmirumbo: un solo formulario, sin cuenta ni contraseña. Lo revisamos y te contactamos por WhatsApp.", both with the municipality read from the locality record, and the sitemap lists it (`base-layout`, "The sitemap lists the pages that exist, from the database (v2)").

The form posts to the address of its own page with the server action of the registration, and the business is created in the locality of that address: no field of the submission chooses or changes the locality. The action reached any other way —posted from another page, or at its own endpoint `/_actions/register`— MUST save nothing and answer 404, and so does the registration page of a municipality that is not an active locality. A saved submission, a new card or the resubmission of a rejected card, MUST be answered with a `303` to the thank-you page, with `Cache-Control: no-store`, so that reloading it never sends the form again; the server builds that address, and no field of the submission can change it. A handled form error renders the form again in the answer to that same submission, with the owner's draft and a notice or field errors, with the status of its error (`400` for a filled trap field or field errors, a number that already has a card and a photo too large or unreadable included; `403` when Turnstile refused it; `413` for a body over the limit of the form; `429` over the quota; `500` when it could not be saved; `502` when Images could not process the photo; `503` when the server was busy with other photos), `Cache-Control: no-store` and no `Set-Cookie`. What the owner wrote MUST NOT travel in an address or a cookie, and MUST NOT be kept on the server: the address of that answer is the form's with the name of the action alone (`/registro?_action=register`), which carries no value, and the measurement leaves the query out of the addresses it records (`base-layout`, "The measurement carries no personal data or text typed by people"), so only `/registro` and `/registro/gracias` reach it.

The thank-you page MUST show the literal message of "A successful submission queues the business and shows the thank-you screen" as its only `h1` and a link "Volver al inicio" to the home of the locality, and nothing else. It has no form and no query, reads nothing, declares `noindex, follow` and no canonical, has the static title "Gracias por registrar tu negocio", is left out of the sitemap and is disallowed by `robots.txt` (`base-layout`, "The open `robots.txt` allows the public site and excludes what is not relevant (v2)").

While Turnstile's switch is on, the form needs client JavaScript ("Without JavaScript the registration says so and cannot be sent while Turnstile is on (v2)"); with it off, the form is submitted and validated without client JavaScript, as "Registration works without client JavaScript" describes, and so the scenarios below that send it without JavaScript hold with the switch off.

#### Scenario: the registration of Tizayuca

- **WHEN** an owner taps "Registra tu negocio gratis" on the home of Tizayuca
- **THEN** they land on `/hidalgo/tizayuca/registro`, headed "Registra tu negocio gratis", whose canonical is that address

#### Scenario: a valid registration

- **WHEN** an owner sends the form filled in correctly, with client JavaScript disabled
- **THEN** the answer is a `303` to `/hidalgo/tizayuca/registro/gracias`, which shows "¡Gracias! Tu negocio está en revisión. Te contactaremos por WhatsApp para confirmar tus datos antes de publicarlo." and "Volver al inicio", and the business is saved in Tizayuca

#### Scenario: a submission with errors

- **WHEN** an owner sends the form with a field wrong
- **THEN** the answer is the form again, with status `400`, `Cache-Control: no-store`, no cookie, the error next to that field and what they wrote still in the form, at an address that carries only the name of the action

#### Scenario: the action reached from elsewhere

- **WHEN** the registration action is posted to the home of a locality, to another page or to `/_actions/register`
- **THEN** the answer is a 404 and no business is created

#### Scenario: the submission does not choose where to return

- **WHEN** a valid submission arrives with extra fields that point to a foreign site
- **THEN** the answer is the thank-you page of the same locality, which the server builds, and no cookie goes out

#### Scenario: the thank-you page is not indexed

- **WHEN** a search engine reads the thank-you page
- **THEN** it asks not to be indexed, declares no canonical, appears in no sitemap and is disallowed by `robots.txt`, while the form page is indexable and listed in the sitemap

### Requirement: The zone is typed with the locality's zones as suggestions, and a name that is none of them is kept as "Otra" (v2)

Superseded in v2 by The zone is chosen from the zones of the postal code the business types, or written when it does not appear (v2) — source: decision of the product owner, 2026-10-18 (EMR-74).

Added in v2 — source: decision of the product owner, 2026-10-18 (EMR-39); ADR 0006. With 105 zones in Tizayuca, a list to scroll is no way to find one's own. It takes the place of "Zone "Otra" with free text pending normalization", and in "Required and optional form fields" of the zone as "closed catalogue list with an "Otra" option + free text" and of "Otra" at the end of the zones in the scenario "closed catalogue lists"; and in "The server validates every field and returns per-field errors in Spanish", of the zone outside the catalogue as a rejection, and of the literal "Elige tu colonia", which no field shows any more.

The zone MUST be one text field, labelled "¿En qué colonia estás?", whose suggestions are the browser's own (a `datalist`, with no JavaScript of the site): the visible zones of the locality ("The zone options come from the active locality (v2)"), each by the name the directory shows it with (`public-directory`, "A zone whose name repeats in its locality is shown with its settlement type (v2)"), in alphabetical order. Typing part of a name offers the zones that contain it: typing "hacien" offers "Haciendas de Tizayuca". Below the field, the literal help line MUST always be visible: "Empieza a escribirla y elígela de la lista. Si no aparece, escríbela completa y nosotros la acomodamos." There is no option "Otra" to choose and no second field for it.

The server MUST decide the zone from the text that arrives, compared as the site compares zone names, ignoring capitals, accents and punctuation: a text that is the display name of one visible zone of the locality ("El Carmen (Fraccionamiento)"), or else the name of exactly one ("El Chopo", when the zone that shares its name is hidden), selects that zone, and nothing else is kept. A text that names no visible zone of the locality, or names several ("El Carmen", which two share), is kept as the free text of "Otra", trimmed, with no catalogue zone, so that the admin normalizes it later (PRD §6.3, Appendix A; `data-model`, "The zone allows "Otra" with free text pending normalization"). The submission carries a name, never an identifier, so no submission can link a business to a zone of another locality or to a hidden zone. An empty zone MUST NOT be saved and MUST show the literal message "Escribe el nombre de tu colonia" next to the field; a zone of more than 80 characters, "Deja esto en 80 caracteres o menos".

#### Scenario: the suggestions

- **WHEN** an owner of Tizayuca types "hacien" in "¿En qué colonia estás?"
- **THEN** the browser suggests "Haciendas de Tizayuca", among the visible zones of Tizayuca, and the help line is in view

#### Scenario: a zone typed without capitals or accents

- **WHEN** an owner writes "haciendas de tizayuca" and sends the form
- **THEN** the business is saved with the catalogue zone "Haciendas de Tizayuca" and without free text

#### Scenario: registration with zone "Otra"

- **WHEN** an owner writes "Rinconada del Venado", which is no zone of the locality, and sends the form
- **THEN** the business is saved with that free text and without a catalogue zone, pending normalization

#### Scenario: a name two zones share

- **WHEN** an owner writes "El Carmen", and the locality has "El Carmen (Colonia)" and "El Carmen (Fraccionamiento)"
- **THEN** the business is saved with "El Carmen" as the free text of "Otra", and the admin decides which one it is

#### Scenario: no zone

- **WHEN** an owner sends the form with the zone empty
- **THEN** nothing is saved and they see "Escribe el nombre de tu colonia" next to the field

### Requirement: The zone is chosen from the zones of the postal code the business types, or written when it does not appear (v2)

Added in v2 — source: decision of the product owner, 2026-10-18 (EMR-74); ADR 0006. Typing the zone with the browser's suggestions turned out uncomfortable to use, so the zone is a classic select again, made short by the postal code. It takes the place of "The zone is typed with the locality's zones as suggestions, and a name that is none of them is kept as "Otra" (v2)", and brings back, in "Required and optional form fields", the zone as a "closed catalogue list with an "Otra" option + free text", whose "Otra" reads "Mi colonia no aparece", and, in "The server validates every field and returns per-field errors in Spanish", the literal "Elige tu colonia" and a zone outside the catalogue as a rejection. It amends "Required and optional form fields" with one more required field, the postal code.

**The fields.** Right before the zone, the form MUST ask for the business's postal code: a text field labelled "Código postal", of at most 5 characters, with the numeric keyboard and the browser's postal-code autofill, and below it, always visible, the literal help line "Si no te lo sabes, viene en tu recibo de luz o de agua." The zone MUST be a classic select labelled "¿En qué colonia estás?" whose first option, "Elige tu colonia", is none; then the zones the form offers ("The zone options come from the active locality (v2)"), each by the name the directory shows it with (`public-directory`, "A zone whose name repeats in its locality is shown with its settlement type (v2)"), grouped by postal code: one group per postal code, in ascending order, labelled "C.P. <código postal>", each with its zones in alphabetical order, and the zones without a postal code (only one the admin added before zones had one, `data-model`) in a last group, "Otras colonias"; and last, the option "Mi colonia no aparece". Below the select, always visible: "Si tu colonia no aparece en la lista, elige “Mi colonia no aparece” y escríbela abajo." After it comes a text field labelled "Si tu colonia no aparece, escribe cómo se llama", of at most 80 characters.

**With JavaScript**, the page's own bundled script narrows the select: once the postal code has five digits, the select keeps only that postal code's group (and "Otras colonias", if there is one), with "Elige tu colonia" first and "Mi colonia no aparece" last; a zone chosen that is no longer there is unchosen; with fewer digits every group is back. When five digits name no group, the form says, under the postal code and announced as a status, "No tenemos colonias con ese código postal. Revisa que esté bien o elige “Mi colonia no aparece”.", and the select offers only "Mi colonia no aparece". The field for the name of a zone is shown only while "Mi colonia no aparece" is chosen. What the script needs travels in the markup, each group carrying its postal code, never in an inline script or a `style` attribute (`deployment`, "Every response carries the security headers and the content security policy (v2)"); the script takes whole groups out and puts them back, never hiding options one by one, which a phone's select may still show. **Without JavaScript**, which is possible only while Turnstile's switch is off ("Without JavaScript the registration says so and cannot be sent while Turnstile is on (v2)"), the select shows every group and the field for the name is always visible.

**On the server.** The postal code MUST NOT be empty ("Escribe tu código postal") and MUST be exactly five digits once trimmed ("Revisa tu código postal: deben ser 5 dígitos"). The select sends the slug of a zone or the value of "Mi colonia no aparece", never an identifier: no zone chosen, or a slug that is not of a zone the form offers (another locality's, a hidden one), MUST NOT be saved and shows "Elige tu colonia" next to the select. Once the postal code is valid, a zone whose postal code is another is refused with "Esa colonia no es de ese código postal. Revisa el código o elige otra colonia." next to the select; a zone without a postal code goes with any. With "Mi colonia no aparece", the name is required ("Escribe el nombre de tu colonia"), at most 80 characters ("Deja esto en 80 caracteres o menos"), and is saved trimmed, exactly as written, as the free text of "Otra", with no catalogue zone, for the admin to normalize (PRD §6.3, Appendix A; `data-model`, "The zone allows "Otra" with free text pending normalization"); the server does not match it against the zones. With it, any five digits are a postal code, even one that no zone of the locality has: a new housing development may have one that SEPOMEX does not list yet, the admin verifies every card by WhatsApp before publishing it, and the postal code is not shown to anyone else. A catalogue zone with a name written too keeps only the zone.

**What is kept.** The postal code is saved with the card, and an edit saves it in its pending edit, with the rest of its full content (`data-model`, "A business and its pending edit store the postal code the owner typed (v2)"); the panel shows it in the detail of a card and compares it in the detail of an edit (`admin-review`). No public page shows it: whether the public card shows the postal code is not decided. The edit form is prefilled with the card's postal code, or, for a card registered before the form asked for it, with the postal code of its catalogue zone, so a zone left as it was stays valid; a card whose zone is "Otra" opens with "Mi colonia no aparece" chosen and its free text written (the scenario "business with an unnormalized zone "Otra"" of "The management link opens the card in edit mode with the same prefilled form").

#### Scenario: the postal code narrows the zones

- **WHEN** an owner of Tizayuca types "43808" in "Código postal", with JavaScript
- **THEN** the select offers "Elige tu colonia", the zones of 43808 ("Arboledas", "Atempa", "Campestre", "Huicalco", "Quinta Esperanza", "Quintas de Tizayuca", "Real de San Jerónimo") and "Mi colonia no aparece", and nothing else

#### Scenario: another postal code unchooses the zone

- **WHEN** an owner who chose "Huicalco" changes the postal code to "43815"
- **THEN** the select offers the zones of 43815, "Huicalco" is not among them, and no zone is chosen

#### Scenario: a postal code no zone has

- **WHEN** an owner types "43899"
- **THEN** the form says "No tenemos colonias con ese código postal. Revisa que esté bien o elige “Mi colonia no aparece”." and the select offers only "Mi colonia no aparece"

#### Scenario: without JavaScript

- **WHEN** Turnstile's switch is off and an owner opens the registration of Tizayuca without JavaScript
- **THEN** the select lists the 105 zones of Tizayuca under 15 groups, from "C.P. 43800" to "C.P. 43825", and the field "Si tu colonia no aparece, escribe cómo se llama" is in view

#### Scenario: registration with zone "Otra"

- **WHEN** an owner types "43899", chooses "Mi colonia no aparece" and writes "Rinconada del Venado"
- **THEN** the business is saved with the postal code 43899, that free text and no catalogue zone, pending normalization

#### Scenario: a zone of another postal code

- **WHEN** an owner types "43808" and chooses "Haciendas de Tizayuca", of 43815, with JavaScript disabled
- **THEN** nothing is saved and the select says "Esa colonia no es de ese código postal. Revisa el código o elige otra colonia."

#### Scenario: a postal code that is not one

- **WHEN** an owner sends "4381" or "43 815" as the postal code
- **THEN** nothing is saved and the field says "Revisa tu código postal: deben ser 5 dígitos"

#### Scenario: no zone

- **WHEN** an owner sends the form with "Elige tu colonia" chosen
- **THEN** nothing is saved and the select says "Elige tu colonia"

#### Scenario: "Mi colonia no aparece" without its name

- **WHEN** an owner chooses "Mi colonia no aparece" and leaves its name empty
- **THEN** nothing is saved and the field says "Escribe el nombre de tu colonia"

#### Scenario: the postal code stays inside

- **WHEN** a card registered with the postal code 43808 is published
- **THEN** the panel shows "Código postal" 43808 in its detail, and no public page shows it

#### Scenario: a card from before the postal code

- **WHEN** the owner of a card registered before the form asked for the postal code, in "Huicalco", opens their management link
- **THEN** "Código postal" says 43808, the postal code of Huicalco, and "Huicalco" is chosen

### Requirement: Every check of the registration form is the server's, with fixed limits (v2)

Added in v2 — source: EMR-39. It settles what "The server validates every field and returns per-field errors in Spanish", "The server normalizes and validates the WhatsApp to 10 digits", "Consent with a visible simplified notice and a consent record" and "Form states and registration accessibility" leave open. Amended on 2026-10-18 (EMR-74) by decision of the product owner: the zone is a select, so its 80 characters are those of the name of a zone that does not appear, the postal code has 5, and the page's own script also narrows the zone select by the postal code ("The zone is chosen from the zones of the postal code the business types, or written when it does not appear (v2)").

The form MUST leave every check to the server (`novalidate`), so that each error is its literal Spanish message next to its field and never a browser's tooltip, while the required fields keep `required` for screen readers and every field keeps the type and keyboard of its kind. Each free-text field has a limit, the same for the browser (`maxlength`) and the server, counted as `maxlength` counts (a line break counts once): the name 80 characters, the postal code 5, the name of a zone that does not appear 80, "¿Qué ofreces?" 200, the landline 20, the address or references 200, the opening hours 100 and the Facebook link 300; past it the field shows "Deja esto en <límite> caracteres o menos" (for "¿Qué ofreces?", the literal "Deja esto en 200 caracteres o menos"). A WhatsApp of more than 30 characters, or with any character other than digits, spaces, hyphens, dots, brackets and `+` (a letter, "no tengo"), is the WhatsApp error. The Facebook link MUST start with `http://` or `https://`, parse as such and carry no credentials (`https://facebook.com@evil.example` leads elsewhere), and it is saved in its canonical form. The category is sent as its slug and MUST be one of the catalogue, and so is the zone (or the value of "Mi colonia no aparece"). The checkboxes count as checked only with what a browser sends for them (`on`): `consent=false` or `consent=yes` is no consent. The form carries the version of the notice it was rendered with in a hidden field, `noticeVersion`, which only detects a mismatch. Every field is read once, its first value, and a field that is not text is empty.

When the form comes back, the first field with an error, in the order of the screen, MUST take the focus (`autofocus`, which needs no JavaScript), every field with an error MUST be marked invalid and point to its message, and what was written MUST be shown bounded to each field's limit, as text. The page's own client JavaScript is one bundled file of the site, never inline (`deployment`, "Every response carries the security headers and the content security policy (v2)"), and does only the two things "Registration works without client JavaScript" allows, the example of "¿Qué ofreces?" and "Enviando..." on the disabled button, and what "The zone is chosen from the zones of the postal code the business types, or written when it does not appear (v2)" adds: narrowing the zone select by the postal code and showing the field for the name of a zone that does not appear; while Turnstile is on, the widget adds a second bundled file of its own ("Turnstile is checked on the server, fails closed and has a switch in the database (v2)"). When the form comes back with a category chosen, the server already writes that category's example.

#### Scenario: a link without its scheme

- **WHEN** an owner writes "facebook.com/minegocio" in the Facebook link and sends the form
- **THEN** the browser lets it through, and the server answers "El link de Facebook debe empezar con http:// o https://" next to the field

#### Scenario: a field past its limit

- **WHEN** a submission forged without the form carries a name of thousands of characters
- **THEN** nothing is saved, the name shows "Deja esto en 80 caracteres o menos" and its first 80 characters

#### Scenario: the focus after an error

- **WHEN** the form comes back with errors in the WhatsApp and the landline, with client JavaScript disabled
- **THEN** the focus is on the WhatsApp field, and each error is announced with its field

#### Scenario: the consent is what a browser sends

- **WHEN** a submission forged without the form carries `consent=false`
- **THEN** nothing is saved and the form says "Marca la casilla para poder registrar tu negocio"

### Requirement: The registration's honeypot and per-IP quota are those of the public forms (v2)

Added in v2 — source: ADR 0012; `deployment`, "Anti-abuse counters live in a Durable Object and never in PostgreSQL (v2)", which also says how the address is read. It settles, for the registration, the honeypot and the quota of "The registration and edit forms are protected by quotas, honeypot and Turnstile (v2)"; Turnstile, its kill switch and the alert of the daily threshold are settled in "Turnstile is checked on the server, fails closed and has a switch in the database (v2)" and "The daily registrations alert goes out once per local day (v2)". Amended on 2026-10-18 by EMR-42: a submission Turnstile refused spends no quota either. Amended on 2026-12-21 (EMR-82) by decision of the product owner. The registration form shows a retry notice when its trap field is filled.

The registration form carries the trap field of the public forms, the same as the report form's: invisible, out of the keyboard's order, hidden from screen readers and away from autofill, and trimmed before it is checked, so that a value of only spaces counts as empty. The submission check MUST refuse a filled trap field before it opens a database connection. It saves nothing, opens no image and spends no quota. The form comes back with status `400`, `Cache-Control: no-store` and the draft. The notice above the form takes the focus and says "No pudimos recibir tu registro" and "Tus datos siguen aquí. Vuelve a tocar «Registrar mi negocio» para enviarlo otra vez." The returned trap field is empty, and the owner supplies consent and any photo again.

The per-IP quota of the registrations is its own purpose of the quota counter, `registration`: 3 per address in a window of one hour that starts with its first counted registration, counted apart from the search, the reports, the edits and the SMS. Only a submission that passed the trap field, Turnstile (or came while its switch is off) and the validation of every field counts, whether it then creates a card, resubmits a rejected one or meets a number that already has a card; so a typo or a refused token spends no quota, and finding out which numbers have a card takes one counted submission each. The quota is checked before the number is looked up. Over it, nothing is saved and the form comes back with the literal text "Ya recibimos varios registros desde aquí. Espera un rato y vuelve a intentar." above it, with what the owner had written, status `429` and `Cache-Control: no-store`. A request that carries no address of its visitor —only possible on a developer's machine— is not counted. When the counter cannot answer, the registration goes on as if it were within the quota.

#### Scenario: the fourth registration of the hour

- **WHEN** an address that sent three valid registrations this hour sends a fourth
- **THEN** nothing is saved, the answer is a `429` with "Ya recibimos varios registros desde aquí. Espera un rato y vuelve a intentar." and what the owner had written, and another address registers normally

#### Scenario: what does not count

- **WHEN** an address sends submissions caught by the trap field and submissions with a field wrong
- **THEN** none of them spends its quota

#### Scenario: independent counters

- **WHEN** an address over its report quota registers, or an address over its registration quota reports or searches
- **THEN** the registration is saved, or the report and the search go on

#### Scenario: the trap field

- **WHEN** a registration arrives with the trap field filled, or with only spaces in it
- **THEN** the first comes back with status `400`, the retry notice and an empty trap field, and a valid retry from that form creates the card. A value of only spaces is accepted on the first submission

### Requirement: Turnstile is checked on the server, fails closed and has a switch in the database (v2)

Added in v2 — source: ADR 0012; decision of the product owner, 2026-10-18 (EMR-42); Cloudflare's Turnstile documentation (client-side rendering, server-side validation, testing), read on 2026-10-18. It settles, for the registration, Turnstile, its kill switch and the test keys of "The registration and edit forms are protected by quotas, honeypot and Turnstile (v2)". The edit form (EMR-43) uses the same widget and the same check, with its own action. Amended for the redesign (EMR-TBD) by "The registration is one form in five numbered blocks, beside how it works (v2)": a refused submission comes back with the notice "No pudimos comprobar que eres una persona" and "Tus datos siguen aquí. Vuelve a tocar «Registrar mi negocio» y, si sigue fallando, recarga la página." at the top. Amended on 2026-12-21 (EMR-82) by decision of the product owner. The shared widget explains client-side errors and interactive timeouts while it retries.

**The widget.** While the switch is on, the registration form MUST carry Cloudflare's Turnstile widget in managed mode, after the consent block and before the submit button, rendered in Spanish at the width of the form, with the site key of the environment and the action `registration`. The page's markup carries no script of Cloudflare: a bundled script of the site loads Turnstile's `api.js` from `https://challenges.cloudflare.com/turnstile/v0/api.js`, exactly as Cloudflare publishes it, and renders the widget there, which puts its token in the field `cf-turnstile-response` of the form. The submit button is disabled until the widget has a token, and again while the token has expired or the widget failed, until it gets a new one; a page restored from the browser's history asks for a new token, since its token was spent. A widget error, an interactive timeout, a failed `api.js` load or a missing site key shows "No pudimos comprobar que eres una persona. Espera unos segundos y, si el botón sigue apagado, recarga la página o prueba con otro navegador." next to the widget while the button is disabled. The widget keeps its automatic retry. Success hides the notice and enables the button. The reset after restoring a page from browser history hides the notice and holds the button until a fresh token arrives. Token expiration alone holds the button while Turnstile refreshes the token. Each environment names its site key in `TURNSTILE_SITE_KEY` (`deployment`): the widget `enmirumbo` in production, the widget `enmirumbo-dev` in `dev` and `stage`, and Cloudflare's always-pass test site key on the local Worker; the secret key is the Worker secret `TURNSTILE_SECRET_KEY`.

**The check.** The server MUST decide a submission in this order, and each step that refuses it saves nothing and opens no image: the trap field; Turnstile; every field; the per-IP quota; then the photo (EMR-40) and the save. The action reads the switch through `HYPERDRIVE_FRESH`. With it on, the token MUST be validated with Cloudflare's siteverify: one request with the secret key and the token and nothing else —never the visitor's address, which the privacy notice keeps in the quota counter's memory alone—, which MUST answer within 3 seconds, without a retry. The token is valid only when siteverify says so and carries the action of the form. Anything else refuses the submission: no token, an expired, already spent, invented or forged one, a token of another form, an error of Cloudflare, no answer or one after 3 seconds. A refused submission spends no quota, and the form comes back from that same submission, with what the owner had written, the widget again and the notice of the refusal above it ("No pudimos comprobar que eres una persona" and "Tus datos siguen aquí. Vuelve a tocar «Registrar mi negocio» y, si sigue fallando, recarga la página."), with status `403`, `Cache-Control: no-store` and no `Set-Cookie`. Turnstile fails closed: when Cloudflare's check is down, the admin turns the switch off. The log says that a registration was refused and why (no token, not valid, not checked), never the token or anything of the submission.

**The switch.** Turnstile has a switch in the database, on by default (`data-model`, "The site's switches live in one row of the database (v2)"), that an admin turns off and on without a deploy: today with one SQL statement (README, Operations), later from the panel (epic F). The page reads it through the cached `HYPERDRIVE`, so it shows or hides the widget within a minute of the change; the action reads it fresh, so turning it off lets submissions through at once, and a submission Turnstile refused always comes back with the widget. With the switch off, the form shows no widget and no message about JavaScript, its button is ready, and submissions are accepted without a token; the trap field and the quota keep working. Turning it off never blocks anyone for more than that minute, in which a page still shows the widget; turning it on refuses at most once, for that minute, a form shown without the widget, which then comes back with it.

**The test keys.** Local and CI runs MUST work with Cloudflare's test keys without network: the local Worker (`ENVIRONMENT` `local`), with no secret key or with a test secret key, answers as siteverify answers those keys, without asking it: the always-pass test secret key, which is also the one used when none is set, accepts the dummy token `XXXX.DUMMY.TOKEN.XXXX` that every test site key produces, and nothing else; the always-fail and already-spent ones accept nothing. Outside the local Worker no dummy token can pass: a test secret key, or none, refuses every token and is logged once as a configuration problem; a real secret key never accepts the dummy token; a test site key renders no widget; and the deploy refuses a site key that is not a real one (`deployment`, "Each environment is built and deployed by its own workflow (v2)"). The end-to-end tests answer every request to Turnstile's origin with a local stand-in of `api.js` that produces the dummy token; a check run by hand loads Cloudflare's real script on the preview.

#### Scenario: a valid token

- **WHEN** an owner sends the form filled in correctly, with the token the widget produced
- **THEN** the registration is saved, and siteverify was asked once, with the secret key and the token and without the visitor's address

#### Scenario: a widget error or interactive timeout

- **WHEN** the widget reports an error or an interactive challenge times out
- **THEN** the notice is shown and the button stays disabled while Turnstile retries. When the widget obtains a token, the notice disappears and the button is enabled

#### Scenario: token expiration or a page restored from browser history

- **WHEN** the token expires or a page is restored from the browser's cache
- **THEN** the button waits for a fresh token and no new failure notice appears. Restoring the page clears a notice left by an earlier failure

#### Scenario: a widget that cannot start

- **WHEN** the site key is unavailable or the widget's script fails to load
- **THEN** the widget notice is shown and the form stays unsendable

#### Scenario: a refused token

- **WHEN** a submission arrives with no token, or with an expired, already spent or forged one
- **THEN** nothing is saved, no quota is spent, and the form comes back with status `403`, the notice "No pudimos comprobar que eres una persona" with "Tus datos siguen aquí. Vuelve a tocar «Registrar mi negocio» y, si sigue fallando, recarga la página." above it, what the owner had written and the widget

#### Scenario: Cloudflare does not answer

- **WHEN** siteverify fails or takes more than 3 seconds
- **THEN** the submission is refused the same way, and the admin can turn the switch off

#### Scenario: a token of another form

- **WHEN** a submission to the registration carries a valid token whose action is not `registration`
- **THEN** it is refused

#### Scenario: the switch turned off

- **WHEN** the admin turns the switch off in the database
- **THEN** a registration without a token is saved at once, the page shows no widget within a minute, and a filled trap field and a fourth registration of the hour from one address are still stopped

#### Scenario: the switch turned on again

- **WHEN** the admin turns the switch on while an owner has the form open without the widget
- **THEN** their submission is refused once and comes back with the widget, and the next one with its token is saved

#### Scenario: test keys locally and in CI

- **WHEN** the local Worker receives the dummy token, with Cloudflare's always-pass test keys or no secret key
- **THEN** it accepts it without any request to Cloudflare, and refuses any other token

#### Scenario: a test key in a deployed environment

- **WHEN** a deployed environment has a test secret key, no secret key or a test site key, or a submission brings the dummy token there
- **THEN** no submission that needs Turnstile passes, the problem is logged once, and the deploy of a test site key stops before changing anything

### Requirement: Without JavaScript the registration says so and cannot be sent while Turnstile is on (v2)

Added in v2 — source: PRD §6.1, ADR 0012; decision of the product owner, 2026-10-18 (EMR-42). It settles "The registration and edit forms require JavaScript for the anti-bot check and say so (v2)" for the registration; the edit form (EMR-43) says it with its own message.

While Turnstile's switch is on, the registration page MUST show, above the fields, only to a browser that does not run JavaScript (a `noscript`), the literal text "Para registrar tu negocio, activa JavaScript en tu navegador. Lo usamos para comprobar que eres una persona.", and the form MUST NOT be submittable: its one submit button is disabled in the page's markup, so neither tapping it nor pressing Enter in a field sends anything, and only the widget's script enables it, once the widget has a token. A submission forged without the form is refused as one without a token. With JavaScript, the text is never shown. With the switch off, the form is sent and validated without JavaScript, as "Registration works without client JavaScript" describes, and the text is not shown. The rest of the site keeps working without JavaScript.

#### Scenario: no JavaScript

- **WHEN** an owner opens the registration page with JavaScript disabled while Turnstile is on
- **THEN** they read "Para registrar tu negocio, activa JavaScript en tu navegador. Lo usamos para comprobar que eres una persona." above the fields, and neither the button nor Enter sends the form

#### Scenario: with JavaScript

- **WHEN** an owner opens the page with JavaScript enabled
- **THEN** the text is not shown, and the button is enabled as soon as the widget has its token

#### Scenario: the switch off without JavaScript

- **WHEN** Turnstile's switch is off and an owner sends the form with JavaScript disabled
- **THEN** the text is not shown and the registration is processed on the server as without Turnstile

### Requirement: The daily registrations alert goes out once per local day (v2)

Added in v2 — source: ADR 0012, ADR 0013; decision of the product owner, 2026-10-18 (EMR-42). Amended on 2026-10-18 by EMR-43 and the decision of the product owner of that date: Workers Logs are off (`deployment`, "Workers Logs and traces stay off in every environment (v2)"), so until the email arrives the line is seen only live, with `wrangler tail`. It settles the alert of the daily threshold of "The registration and edit forms are protected by quotas, honeypot and Turnstile (v2)" and of "Anti-abuse without a captcha on the public form".

Each locality has a daily registrations threshold, 20 by default (`data-model`, "The locality is a first-class record keyed by the INEGI municipality code (v2)"), which a super admin changes with SQL until the panel does (epic F, README, Operations); none disables the alert. A task of the hourly job (`deployment`, "Scheduled work runs from one hourly Cron Trigger per environment (v2)") counts, for each active locality with a threshold, the registrations of its local day, in its IANA time zone, up to the time the run was scheduled for: the organic businesses whose `registered_at` falls in that day, new cards and resubmitted rejected cards, whose wait restarts; a card the admin creates is not one. When they are more than the threshold, the admin MUST be alerted, once that day: the run that finds it first claims the alert by writing the locality's day in `daily_registration_alerted_on`, in the same statement that finds it, and only a locality whose last alert is of an earlier day can be claimed. So the later runs of the day, a run repeated, two runs at once and the first run after one that did not happen alert at most once, and the next local day counts from zero and may alert again. The alert blocks nobody and changes nothing else.

The immediate alert MUST remain one structured line in the Worker log, a warning whose fields are `alert: "daily-registrations"`, the code of the locality, its day, the count and the threshold, and nothing about a business, a person or an address. Amended on 2026-10-29 (EMR-55) by decision of the product owner: the daily email (`deployment`, "The daily email to the admin lists the pending items and what expires within seven days (v2)") includes the previous local day's alert as another channel. The same atomic claim also keeps its local day, observed registration count and threshold in `daily_registration_alert_snapshots`, retaining at most the claimed local day and the preceding one. The email reads that state rather than coupling delivery to the immediate channel. An alert before 08:00 today MUST NOT erase yesterday's snapshot, and later card changes or a changed threshold MUST NOT change it. For a legacy claim without a snapshot, the email may reconstruct its count from the current state when `daily_registration_alerted_on` still names yesterday. The log line remains unchanged.

#### Scenario: passing the threshold

- **WHEN** a locality with a threshold of 20 receives its 21st registration of its local day
- **THEN** the next hourly run writes one alert line with its code, the day, 21 and 20, and nobody is blocked

#### Scenario: at the threshold

- **WHEN** a locality has exactly as many registrations in its day as its threshold
- **THEN** no alert goes out

#### Scenario: once a day

- **WHEN** the runs after the alert find the locality still over its threshold that day, or a run is repeated, or two run at once
- **THEN** no other alert goes out that day, and the next day alerts again only if it passes the threshold

#### Scenario: the locality's own day

- **WHEN** registrations arrive at 23:30 and at 00:30 in the time zone of the locality
- **THEN** they count in two different days, whatever the date in UTC

#### Scenario: other localities

- **WHEN** one locality passes its threshold
- **THEN** only it is alerted; another locality under its own threshold, an inactive one and one without a threshold are not

### Requirement: Photos are uploaded through the Images binding, within a ceiling of work (v2)

Added in v2 — source: ADR 0011, EMR-40 and the decisions of the product owner of 2026-10-18 (the crops, the answer when Images cannot process a photo, the order of the checks and the cleanup). It settles, for the Worker and the Images binding, what "The photo field explains the PRD §6.1 policy and opens the phone gallery", "The server only accepts the photo if it is a real image of at most 5 MB", "Image work has a ceiling, and what does not fit is turned away with a message, not queued", "The photo is stored compressed, without metadata and with a server-generated reference", "Resubmission after a rejection allows changing or removing the photo" and "Photos are stored as two WebP sizes in R2 under opaque keys (v2)" leave open; and it replaces, in "The server only accepts the photo if it is a real image of at most 5 MB", the literal "No pudimos preparar tu foto. Intenta con otra." Amended for the redesign (EMR-TBD) by "The registration has no "Dejar mi ficha sin foto", and a resubmission keeps only the photo it sends (v2)": the registration's photo field has no "Dejar mi ficha sin foto", and a resubmission without a file leaves the card without a photo; the checkbox stays on the edit form and the panel's rectification.

The photo field is a file field labelled "Foto de tu negocio (opcional)" that accepts `image/jpeg,image/png,image/webp`, the formats the server takes: a phone still offers its gallery, and iOS turns a HEIC photo into a JPEG before sending it. It has no `capture` and no `multiple`, and sits between "Link de tu Facebook (opcional)" and the consent block. The policy is its help text, above it and tied to it, and below it is the checkbox "Dejar mi ficha sin foto", unchecked when the form opens. The form is sent as `multipart/form-data`, and no script of the site touches the photo. When the form comes back, the checkbox comes back as it was sent and the photo field is empty: when the submission carried a photo and the photo is not what came back with an error, the field says "Tu foto no se quedó guardada: vuelve a elegirla antes de enviar.", a note tied to it that neither marks it invalid nor takes the focus. An error of the photo marks it invalid and takes the focus as any field's does.

A submission is decided in this order, each step only when the one before let it through: the trap field; Turnstile, while its switch is on ("Turnstile is checked on the server, fails closed and has a switch in the database (v2)"); every field, where the photo is only weighed, never opened; the per-IP quota; the photo; and the save. So a submission refused by Turnstile (`403`) opens no image and stores no file. A file over 5 MB (counted as 5 × 1024 × 1024 bytes, so a phone's "5 MB" fits) is "Esa foto pesa más de 5 MB. Sube una más ligera." beside the errors of the other fields, so a typo sent with a photo spends neither quota nor image work. Then the photo's first bytes MUST be those of a JPEG, a PNG or a WebP, whatever its name or the type the browser declared, and its header, read by the Images binding (`info`, which is free), MUST say the same format and at most 40,000,000 pixels; anything else is "No pudimos leer esa foto. Sube una imagen JPG, PNG o WebP.", and no transformation is spent on it. Only the first file of the field is read, and an empty one (a file field left empty) is no photo. When "Dejar mi ficha sin foto" is checked, a file sent with it is ignored and never opened.

The only step that opens the original is one transformation into a working copy: the whole photo scaled down, never up, into a 2400×2400 box, as WebP of quality 90, so both crops come out of it at their size for any photo between 1:2 and 2:1, whatever its orientation, and every later step works on at most 5.76 megapixels. At most 4 of these run at once in each instance of the Worker, whose memory the ceiling protects; one more is turned away at once with "Estamos recibiendo muchas fotos, intenta de nuevo en un momento" next to the photo field, never queued, and a slot a request abandoned is free again after 30 seconds. Each variant is cut from the working copy, never from the original: scaled to fill exactly its width and height and cropped from the centre (`fit: "cover"`, `gravity: "center"`), so the listing card's 400×400 square and the card's 1200×900 box never move while they load, as a still WebP, at the first quality of 75, 60, 45 and 30 at which it weighs within `public-directory`, "Photo weight does not break the 4G budget", and its size is checked with `info`. WebP keeps no metadata; Images applies the EXIF rotation before it discards it. A photo costs three transformations of the monthly allowance, and one more each time a variant is compressed again. On the Free plan the allowance is 5,000 unique transformations a month, after which Images answers with error 9422 and charges nothing.

When Images fails on the photo (its monthly allowance spent, an outage, a file it cannot read), or a variant does not fit its weight at the lowest quality or comes back at another size, nothing is saved and the form comes back with "No pudimos procesar tu foto. Intenta con otra o envía tu registro sin foto." next to the photo field and everything else the owner wrote. The log says only the kind of the failure (the code of the Images error, or a fixed reason), never anything about the file or who sent it.

The full variant is written first and then the card, under a new photo key; if either write fails, both keys are deleted. When the registration is then not saved (a number that already has a card, a card the admin resolved a moment before, a failure of the database), both objects are deleted. When a resubmission replaces the card's photo or removes it, the objects of the old photo are deleted once the card no longer names it; a stored value that is not a photo key names no objects. A deletion that fails is logged by its kind and does not fail the registration: what it leaves behind is an object that no card names, for the orphan sweep (`data-model`). The photo of a card in review lives in the public media bucket under its key, which no public page names until the card is published (`public-directory`, "The photo of an unpublished business is referenced on no public surface (v2)").

The body of an action MAY be at most 10 MiB, twice the photo's limit, so a photo somewhat over 5 MB still reaches the registration, which answers next to the field with everything else that was written. A body over that limit is refused before it is read, from its `Content-Length` when it has one. The `413` response shows a focused notice with "Esa foto pesa más de 5 MB. Sube una más ligera." The form has no draft or invalid field. The other answers of the photo are `400` for a photo too large or unreadable, `503` when the server is busy with other photos and `502` when Images could not process it ("The registration page of a locality lives under it, and lands on its thank-you page (v2)").

Locally and in the tests the binding is Wrangler's offline Images, which applies the sizes, the crop and the format with sharp, ignores the quality and spends none of the allowance; a deployed environment uses Cloudflare Images.

#### Scenario: the field

- **WHEN** an owner opens the registration form on their phone
- **THEN** they see "Foto de tu negocio (opcional)" with the policy above it and no "Dejar mi ficha sin foto", and tapping the field offers the gallery

#### Scenario: a photo with another field wrong

- **WHEN** an owner sends a photo with the WhatsApp wrong
- **THEN** nothing is opened or stored, the WhatsApp takes the focus with its error, and the photo field is empty and says "Tu foto no se quedó guardada: vuelve a elegirla antes de enviar."

#### Scenario: a photo over 5 MB with another field wrong

- **WHEN** an owner sends a 6 MB photo and leaves the name empty
- **THEN** the form comes back with "Escribe el nombre de tu negocio" and "Esa foto pesa más de 5 MB. Sube una más ligera.", and no quota or image work was spent

#### Scenario: a photo Turnstile refused

- **WHEN** a submission with a photo arrives without a valid Turnstile token while the switch is on
- **THEN** the form comes back with status `403` and the Turnstile message, no image is opened, no file is stored and no quota is spent

#### Scenario: a page named as a photo

- **WHEN** a submission carries `foto.jpg`, declared `image/jpeg`, whose content is HTML
- **THEN** it comes back with "No pudimos leer esa foto. Sube una imagen JPG, PNG o WebP." and Images was never called

#### Scenario: 100 megapixels in a few bytes

- **WHEN** a submission carries a PNG of 62 bytes whose header says 10,000×10,000 pixels
- **THEN** its header is read for free and it comes back with the unreadable-photo message, and nothing is transformed

#### Scenario: the slots are taken

- **WHEN** a photo arrives while 4 originals are being opened in the same instance of the Worker
- **THEN** it comes back at once with "Estamos recibiendo muchas fotos, intenta de nuevo en un momento", status `503`, with everything else that was written and nothing saved

#### Scenario: both variants from one working copy

- **WHEN** a photo is accepted
- **THEN** Images opens the original once, into the working copy, and both variants are cut from that copy while its slot is already free

#### Scenario: a portrait photo

- **WHEN** an owner uploads a photo 900 pixels wide and 1600 tall
- **THEN** the listing card's variant is its centre square and the card's its centre 4:3 band, both with its whole width, at exactly 400×400 and 1200×900

#### Scenario: a photo hard to compress

- **WHEN** the card's variant weighs more than 250 KB at quality 75
- **THEN** it is compressed again from the working copy at 60, 45 and 30 until it fits, and it is stored at the first that fits

#### Scenario: the monthly allowance is spent

- **WHEN** Images answers error 9422 while the photo is transformed
- **THEN** nothing is saved, the form comes back with "No pudimos procesar tu foto. Intenta con otra o envía tu registro sin foto." and what the owner wrote, with status `502`, and the log says only "Images 9422"

#### Scenario: a number that already has a card

- **WHEN** a submission with a photo meets a number whose card is published
- **THEN** both objects just written are deleted and the owner sees the already-registered-number message

#### Scenario: the old photo goes after the new one is saved

- **WHEN** a rejected card is resubmitted with another photo
- **THEN** the new objects are written, the card is saved with the new key, and then the objects of the old photo are deleted

#### Scenario: the checkbox and a file

- **WHEN** an edit checks "Dejar mi ficha sin foto" and also carries a file (the registration has no such checkbox)
- **THEN** the pending edit asks to leave the card without a photo, and the file is never opened

#### Scenario: a body far over the limit

- **WHEN** an owner sends the form with an 11 MB photo
- **THEN** the answer is a `413` with the focused notice "Esa foto pesa más de 5 MB. Sube una más ligera." and an empty form with no invalid field, and nothing is saved

### Requirement: The edit mode of a locality lives under it, and lands on its confirmation (v2)

Added in v2 — source: ADR 0007, ADR 0019, EMR-43 and the decisions of the product owner of 2026-10-18; `base-layout`, "The admin panel and the edit mode stay out of the measurement by where they live (v2)"; "The registration page of a locality lives under it, and lands on its thank-you page (v2)", whose pattern every public form follows. It takes the place of the route `/editar/<token>` at the root in "The management link opens the card in edit mode with the same prefilled form" and "A token that is not exactly the current one opens nothing and gives nothing away", and settles what they, "Sending the edit does not touch the public card: it creates a pending edit", "The edit goes through the same validations as the registration and cannot set what is not its to set" and "Sending changes when others are already waiting replaces the previous ones" leave open. Amended on 2026-12-21 (EMR-82) by decision of the product owner. Only a saved submission redirects to confirmation. An unexpected failure uses the general error page in `base-layout`.

**The link.** The management link of a card is `/{estado}/{municipio}/editar/<token>`, under the locality of the card; `editar` is a reserved segment (`data-model`, "The slugs of the catalogues do not produce ambiguous URLs at the root of a locality (v2)"), and the token is the one of `data-model`, "The management link is issued by the panel alone and resolved by its fingerprint (v2)". The page MUST resolve the token before anything else, always by the fingerprint of what arrived in the address, in one query that asks for a published card of the page's locality with that fingerprint, and compare the fingerprint found with the one computed in constant time. Every address under `/{estado}/{municipio}/editar/` that does not open a card —an invented token, one altered in a character, one a regeneration invalidated, one of a card that is no longer published, of a card of another locality or of a deleted card, a token of any other shape, and the address without a token— MUST answer the site's 404 page, with the same body, status and headers for all of them; every token, whether it opens a card or not, costs that same single query before the answer is decided. They differ from the 404 of an address outside the edit mode only in the headers below, which every response of the edit mode carries.

**What every response of the edit mode carries.** Every response at `/{estado}/{municipio}/editar/` and below, whatever its case or URL encoding —a page, its confirmation, a redirect and a 404 alike— MUST carry `Referrer-Policy: strict-origin`, the panel's, which sends at most the site's origin, also to the site's own pages such as the privacy notice and the home, and keeps the `Origin` of the form's submission; `X-Robots-Tag: noindex, nofollow`; and `Cache-Control: no-store`. Its pages MUST declare the same referrer policy and `noindex, nofollow` in their markup, MUST have no canonical, and are never measured (`base-layout`). No page of the edit mode links outside the site or to an address that carries the token, no public page links to the edit mode, the sitemap leaves it out and `robots.txt` never names it.

**The page.** The page reads through `HYPERDRIVE_FRESH`, everything on one connection, the switch of Turnstile included: the edit mode is a verification flow and follows writes, so the owner's last edit is there when they come back. It reads only the fields of the form, never the status, the origin, the trades, the dates, the consent record, the link or the photo key. It MUST be headed with the literal text "Edita tu ficha" as its only `h1`, its title is that same static text, which names nothing of the card, and its form is the registration's with the differences the requirements of the edit name: the note and the link in place of the consent block, "Enviar cambios", the warning at the top while an edit waits, and its own messages. Opened without a submission, the form is prefilled with the edit the card has waiting, if any, or else with the card as it is published: the category chosen, the zone by the name the directory shows it with, or the free text of "Otra" as it was written, the optional fields as they are, "Dejar mi ficha sin foto" checked only when the waiting edit removes the photo, and the photo field empty, with the note of "The edit of a card may change its photo, which reaches the card only when the edit is applied (v2)" when the waiting edit carries a new photo. A zone the admin hid after the card took it is still offered to that card, so a zone left as it was keeps it. When the form comes back from a submission, it shows what that submission wrote; when the body was over the limit of the actions, which leaves nothing to read, the form comes back as the page opens it, with the photo's message.

**The submission.** The form posts to the address of its own page with the server action of the edit, and the card is the one that address opens: no field of the submission chooses or changes the card or the locality. The action reached any other way —posted from another page, the confirmation included, or at its own endpoint `/_actions/edit`— and a submission whose token does not open a card MUST save nothing and answer 404. Saved changes MUST be answered with a `303` to the confirmation, `/{estado}/{municipio}/editar/gracias`, which the server builds and which carries no token, with `Cache-Control: no-store`, so that reloading it never sends the changes again. A handled form error renders the form again in the answer to that same submission, with the owner's draft and a notice or field errors, with the status of its error (`400` for a filled trap field or field errors, another card's number and a photo too large or unreadable included; `403` when Turnstile refused it; `413` for a body over the limit of the form; `429` over the quota; `500` when it could not be saved; `502` when Images could not process the photo; `503` when the server was busy with other photos) and no `Set-Cookie`. What the owner wrote MUST NOT travel in an address or a cookie. The log says that an edit could not be saved and the kind of the failure, never the token, whole or in part, or anything of the submission.

A proposed WhatsApp is "another card's" when a card of the same locality other than this one has it, whatever its status: applying the edit could never give the card that number, and the admin checks it again when applying (`admin-review`). The pending edit is saved in one transaction that first locks the card the link opens, checked again —so a link the admin regenerated, or a card unpublished, a moment before saves nothing and answers 404—, then supersedes the edit waiting and saves the new one (`data-model`, "A pending edit replaced by a newer one is kept as superseded (v2)"); so two submissions at once wait for each other and leave exactly one pending edit, and neither owner sees an error.

**The confirmation.** The confirmation MUST show the literal message of "Sending the edit does not touch the public card: it creates a pending edit" as its only `h1` and a link "Volver al inicio" to the home of the locality, and nothing else. It has no form, no query and no token, reads nothing, and its title is the static "Gracias por tus cambios".

#### Scenario: the owner opens their link

- **WHEN** the owner of a published card of Tizayuca opens `/hidalgo/tizayuca/editar/<token>`
- **THEN** they see "Edita tu ficha" and the form prefilled with their card, and the response carries `Referrer-Policy: strict-origin`, `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`, declares no canonical and loads no script of another site but Turnstile's

#### Scenario: the same 404 for every link that opens nothing

- **WHEN** an invented token, the owner's token altered in its last character, a token a regeneration invalidated, the token of a card that is no longer published, of a card of another locality and of a deleted card, and `/hidalgo/tizayuca/editar` are opened, or an edit is posted with an invented token
- **THEN** every answer is a 404 with the same body, the site's 404 page, and the same headers

#### Scenario: from the edit page to the privacy notice

- **WHEN** the owner taps "Lee el aviso de privacidad completo", or the wordmark, on their edit page
- **THEN** the request carries as `Referer` the site's origin alone, never the edit address

#### Scenario: valid changes without JavaScript

- **WHEN** Turnstile's switch is off and the owner sends their changes with client JavaScript disabled
- **THEN** the answer is a `303` to `/hidalgo/tizayuca/editar/gracias`, which shows "¡Gracias! Ya recibimos tus cambios. Los revisamos y en cuanto los aprobemos tu ficha se actualiza. Mientras tanto sigue publicada como está." and "Volver al inicio", and reloading it saves nothing again

#### Scenario: a submission with errors

- **WHEN** the owner sends their changes with the WhatsApp wrong
- **THEN** the answer is the form again, with status `400`, `Cache-Control: no-store`, no cookie, "Revisa tu número de WhatsApp: deben ser 10 dígitos" next to the field, the focus on it and what they wrote still in the form, at the address of their link with only the name of the action

#### Scenario: another card's number

- **WHEN** the owner proposes the number of another card of Tizayuca, published, in review or rejected
- **THEN** nothing is saved and they see "Ese número ya está en otra ficha del directorio." next to the field; the number of their own card, or of a card of another locality, is saved

#### Scenario: the action reached from elsewhere

- **WHEN** the edit action is posted to the home of a locality, to the registration, to the confirmation or to `/_actions/edit`
- **THEN** the answer is a 404 and nothing is saved

#### Scenario: the link stops working while the owner writes

- **WHEN** the admin generates a new link, or unpublishes the card, while the owner is sending their changes
- **THEN** nothing is saved, and the answer is the site's 404

#### Scenario: two submissions at once

- **WHEN** three submissions of the same card arrive at the same time
- **THEN** all three land on the confirmation, and the card has exactly one pending edit and two superseded

### Requirement: The edit's honeypot and per-IP quota are those of the public forms (v2)

Added in v2 — source: ADR 0012; `deployment`, "Anti-abuse counters live in a Durable Object and never in PostgreSQL (v2)", which also says how the address is read; EMR-43 and the decision of the product owner of 2026-10-18. It settles, for the edit, the honeypot and the quota of "The registration and edit forms are protected by quotas, honeypot and Turnstile (v2)", which takes the place of "Anti-abuse for edit submissions, with its own quota". Amended on 2026-12-21 (EMR-82) by decision of the product owner. The edit form shows a retry notice when its trap field is filled.

The server MUST decide an edit in this order, each step only when the one before let it through, so each step that refuses it saves nothing and opens no image: the token, from the address ("The edit mode of a locality lives under it, and lands on its confirmation (v2)"); the trap field; Turnstile, while its switch is on ("The edit form uses Turnstile with its own action, and without JavaScript says so while it is on (v2)"); every field, where the photo is only weighed; the per-IP quota; the photo; and the save.

The edit form carries the trap field of the public forms, the same as the registration's: invisible, out of the keyboard's order, hidden from screen readers and away from autofill, and trimmed before it is checked, so that a value of only spaces counts as empty. The submission check MUST refuse a filled trap field after it resolves the link. It saves nothing, opens no image and spends no quota. The form comes back with status `400`, `Cache-Control: no-store` and the draft. The notice above the form takes the focus and says "No pudimos recibir tus cambios" and "Tus datos siguen aquí. Vuelve a tocar «Enviar cambios» para enviarlo otra vez." The returned trap field is empty, and the owner supplies any new photo again.

The per-IP quota of the edits is its own purpose of the quota counter, `edit`: 3 per address in a window of one hour that starts with its first counted edit, counted apart from the search, the reports, the registrations and the SMS. Only a submission that passed the token, the trap field, Turnstile (or came while its switch is off) and the validation of every field counts, whether it is then saved or meets another card's number; so a typo or a refused token spends no quota. Over it, nothing is saved and the form comes back with the literal text "Ya recibimos varios cambios desde aquí. Espera un rato y vuelve a intentar." above it, with what the owner had written, status `429` and `Cache-Control: no-store`. A request that carries no address of its visitor —only possible on a developer's machine— is not counted. When the counter cannot answer, the edit goes on as if it were within the quota.

#### Scenario: the fourth edit of the hour

- **WHEN** an address that sent three valid edits this hour sends a fourth
- **THEN** nothing is saved, the answer is a `429` with "Ya recibimos varios cambios desde aquí. Espera un rato y vuelve a intentar." and what the owner had written, and another address edits the same card normally

#### Scenario: what does not count

- **WHEN** an address sends edits caught by the trap field, edits with a field wrong, edits Turnstile refused and edits whose token opens nothing
- **THEN** none of them spends its quota

#### Scenario: independent counters

- **WHEN** an address over its edit quota registers or reports, or an address over its registration quota sends an edit
- **THEN** the registration and the report are saved, and so is the edit

#### Scenario: the trap field

- **WHEN** an edit arrives with the trap field filled, or with only spaces in it
- **THEN** the first comes back with status `400`, the retry notice and an empty trap field, and a valid retry from that form saves the pending edit. A value of only spaces is accepted on the first submission

### Requirement: The edit form uses Turnstile with its own action, and without JavaScript says so while it is on (v2)

Added in v2 — source: ADR 0012; EMR-43 and the decision of the product owner of 2026-10-18. It settles, for the edit, Turnstile of "The registration and edit forms are protected by quotas, honeypot and Turnstile (v2)" and the message of "The registration and edit forms require JavaScript for the anti-bot check and say so (v2)".

The edit form uses the registration's widget, check, switch and test keys ("Turnstile is checked on the server, fails closed and has a switch in the database (v2)"), with its own action, `edit`: a token issued for the registration does not pass on the edit, nor one of the edit on the registration. The widget goes after the note on the privacy notice and before the submit button. A refused submission saves nothing, spends no quota, opens no image, and comes back with status `403`, the registration's notice of the refusal above the form, whose second line names «Enviar cambios» ("The edit page shows the card's photo, and its form keeps the registration's fields in four blocks (v2)"), what the owner had written and the widget.

While Turnstile's switch is on, the edit page MUST show, above the fields, only to a browser that does not run JavaScript (a `noscript`), the literal text "Para editar tu ficha, activa JavaScript en tu navegador. Lo usamos para comprobar que eres una persona.", and the form MUST NOT be submittable: its one submit button is disabled in the page's markup, and only the widget's script enables it, once the widget has a token. A submission forged without the form is refused as one without a token. With JavaScript the text is never shown. With the switch off, the form is sent and validated without JavaScript and the text is not shown.

#### Scenario: no JavaScript

- **WHEN** an owner opens their edit page with JavaScript disabled while Turnstile is on
- **THEN** they read "Para editar tu ficha, activa JavaScript en tu navegador. Lo usamos para comprobar que eres una persona." above the fields, and neither the button nor Enter sends the form

#### Scenario: with JavaScript

- **WHEN** an owner opens their edit page with JavaScript enabled
- **THEN** the text is not shown, the widget renders with the action `edit`, and the button is enabled as soon as the widget has its token

#### Scenario: a token of another form

- **WHEN** an edit carries a valid token whose action is `registration`
- **THEN** it is refused with status `403`, and nothing is saved

#### Scenario: the switch off without JavaScript

- **WHEN** Turnstile's switch is off and an owner sends their changes with JavaScript disabled
- **THEN** the text is not shown and the edit is processed on the server as without Turnstile

### Requirement: The edit of a card may change its photo, which reaches the card only when the edit is applied (v2)

Added in v2 — source: decisions of the product owner, 2026-10-18 (EMR-43): the edit is "the same registration form", which has had the photo field since EMR-40, and a new photo the owner already sent stays with their later changes; ADR 0011. It settles the photo of "The management link opens the card in edit mode with the same prefilled form", whose form has the photo field, and of "Sending the edit does not touch the public card: it creates a pending edit"; and it amends "The edit goes through the same validations as the registration and cannot set what is not its to set" in one message, the one of a photo Images could not process.

The edit form has the registration's photo field, its policy and "Dejar mi ficha sin foto", with the same checks, order and literal messages ("Photos are uploaded through the Images binding, within a ceiling of work (v2)"), but one: when Images cannot process the photo, the field of the edit says "No pudimos procesar tu foto. Intenta con otra o envía tus cambios sin cambiar la foto." The registration keeps its own message.

An edit asks one of three things of the card's photo: a new photo, when a file is chosen; no photo, when "Dejar mi ficha sin foto" is checked, which wins over a file sent with it, never opened; or, when neither comes, to keep the photo as it stands: the new photo of the edit it supersedes, when that edit carried one, or else the photo the card has as it is published. A new photo is stored when the edit is submitted, after the quota, in both sizes, under a new photo key that no public page names, and the pending edit records what it asks (`data-model`, "A pending edit may change the photo of its card (v2)"). The card's photo MUST NOT change until the admin applies the edit (`admin-review`, "Applying or discarding a pending edit carries out what it asks of the photo (v2)").

No browser can put a photo back in a file field, so while the edit waiting carries a new photo, the edit form MUST say so by the photo field, below it and tied to it, with the literal text "La foto nueva que nos mandaste se queda, a menos que elijas otra." It is shown only then, and not when the form comes back with "Dejar mi ficha sin foto" checked or with something else to say of the photo (its error, or that a photo sent has to be chosen again); it is a note, which neither marks the field invalid nor takes the focus.

When the edit is not saved (another card's number, a link that stopped opening the card, a failure of the database), the photo just stored is deleted. When a newer edit supersedes one that carried a new photo, the newer edit takes that photo over when it keeps the photo, and nothing is deleted; when it brings another file or checks "Dejar mi ficha sin foto", the objects of that photo are deleted once the newer edit is saved. A deletion that fails is logged by its kind and does not fail the edit: what it leaves behind is an object that no card and no waiting edit names, for the orphan sweep.

#### Scenario: a new photo in the edit

- **WHEN** the owner of a card with a photo chooses another one and sends their changes
- **THEN** the new photo is stored in its two sizes under a new key that the pending edit names, the card keeps its own photo, and no public page names the new one

#### Scenario: removing the photo in the edit

- **WHEN** the owner checks "Dejar mi ficha sin foto" and sends their changes
- **THEN** the pending edit asks to leave the card without a photo, and the card keeps its photo until the edit is applied

#### Scenario: the checkbox and a file

- **WHEN** an edit checks "Dejar mi ficha sin foto" and also carries a file
- **THEN** the pending edit asks to leave the card without a photo, and the file is never opened

#### Scenario: the new photo of the edit waiting stays

- **WHEN** the owner sent a new photo, opens their link again and sends other changes without choosing a file or checking "Dejar mi ficha sin foto"
- **THEN** the form said "La foto nueva que nos mandaste se queda, a menos que elijas otra." by the photo field, the new edit keeps that same photo, whose objects are not deleted, and the card's own photo stays as it was

#### Scenario: a newer edit replaces one with a new photo

- **WHEN** the owner sent a new photo, and then sends other changes with another photo, or with "Dejar mi ficha sin foto" checked
- **THEN** the first edit is superseded, the objects of its photo are deleted, and the card's own photo stays as it was

#### Scenario: nothing about the photo

- **WHEN** an edit chooses no file and leaves "Dejar mi ficha sin foto" unchecked, and the edit it supersedes, if any, carried no new photo
- **THEN** the pending edit asks to keep the photo the card has as it is published

#### Scenario: a photo Images could not process

- **WHEN** Images fails on the photo of an edit
- **THEN** nothing is saved and the field says "No pudimos procesar tu foto. Intenta con otra o envía tus cambios sin cambiar la foto.", with everything else the owner wrote

### Requirement: A resubmission keeps the rejection it answers for the panel (v2)

Added in v2 — source: decision of the product owner, 2026-10-18 (EMR-47); `data-model`, "The business keeps the rejection its resubmission answered (v2)"; `admin-review`, "The queue labels the resubmission of a rejected card, and its detail says why it was rejected before (v2)". It amends "One card per WhatsApp number", whose resubmission sets the date and reason of the rejection to null.

The resubmission of a rejected card MUST still set the date and the reason of its rejection to null, so the 90-day purge of rejected registrations no longer reads them, and in the same write MUST keep them as the card's previous rejection, which only the panel shows. Nothing of it reaches the owner: the thank-you page is the same as for a new registration, and no public page names the rejection or its reason.

#### Scenario: the panel knows it was rejected before

- **WHEN** the owner corrects a rejected card and sends it again
- **THEN** the card is back in review with no rejection, its previous rejection holds the date and the reason it had, and the owner sees the usual thank-you page

### Requirement: The registration is one form in five numbered blocks, beside how it works (v2)

Added in v2 — source: decision of the product owner, 2026-12-10 (redesign); `base-layout`, "A form shows each error with a border, an icon and text, and its answer with errors opens with a summary that takes the focus (v2)". Amended on 2026-12-21 (EMR-82) by decision of the product owner. A filled trap field uses the focused notice and the widget explains failures beside the disabled button. This requirement amends the following sections.

- "Public registration page on a single screen": the form is still one form on one screen, grouped in blocks.
- "Required and optional form fields": the helps of four fields, and the category as option cards ("The category is chosen from option cards (v2)").
- "The registration page of a locality lives under it, and lands on its thank-you page (v2)": the phrase under the `h1`.
- "Turnstile is checked on the server, fails closed and has a switch in the database (v2)": where a refused submission says so.

The redesign keeps the fields, labels, limits, checks, check order and field error messages.

**The page.** The registration page MUST show, under its `h1` "Registra tu negocio gratis", the phrase "Un par de minutos, sin cuenta ni contraseña. Solo lo marcado como opcional puedes dejarlo en blanco." It replaces "Llena este formulario en un par de minutos, sin cuenta ni contraseña. En cuanto lo revisemos, te contactamos por WhatsApp.". The form and an aside "Así funciona" follow. From a tablet the aside is a yellow column of 280px beside the form; on a phone it follows the form. The aside holds three numbered steps and the closing line "Gratis. Sin comisiones.":

1. "Llenas este formulario" — "Sin cuenta ni contraseña."
2. "Te escribimos por WhatsApp" — "Para confirmar que el negocio existe y que el número es tuyo."
3. "Publicamos tu ficha" — "Te mandamos su link para que la compartas."

**The blocks.** The form groups its fields in five numbered blocks, each a `fieldset` whose `legend` carries its number and name:

1. **"Tu negocio"**: "¿Cómo se llama tu negocio?" and "¿A qué se dedica?".
2. **"Cómo te contactan"**: "Tu WhatsApp (10 dígitos)", shown with the fixed prefix "+52" before the field, which is not part of the field's value, and the help "10 dígitos. Aquí te escribimos para confirmar y es el número que verán los vecinos."; and "Teléfono fijo (opcional)".
3. **"Dónde estás"**: "Código postal" and "¿En qué colonia estás?", side by side from a tablet, with their helps; the field of a zone that does not appear; and "Dirección o referencias (opcional)", with the help "Si la escribes, se publica tal cual. Si atiendes desde tu casa, piénsalo: sin dirección solo se ve tu colonia."
4. **"Cuéntales más"**, with the line "Todo opcional, pero ayuda a que te elijan.":
   - "¿Qué ofreces? (opcional)", with the help "Las palabras que escribas aquí son las que encuentran los vecinos al buscar.";
   - "Horario (opcional)", with its example and help;
   - "Link de tu Facebook (opcional)";
   - "¿Haces entregas o vas a domicilio? (opcional)", as a checkbox whose whole row is its target.
5. **"Foto"**: "Foto de tu negocio (opcional)", as a file zone with its policy and nothing else ("The registration has no "Dejar mi ficha sin foto", and a resubmission keeps only the photo it sends (v2)").

The consent block follows the blocks under the heading "Qué pasa con tus datos". Its simplified notice, its version line, its link "Lee el aviso de privacidad completo" and its checkbox keep their exact text. The redesign's summary of the notice in four bullets is not adopted: the simplified notice is part of the versioned notice (`legal-pages`), and rewording it would be a new version that every owner would have to accept again. Turnstile's widget follows while its switch is on. Then come the wine primary button "Registrar mi negocio", the full width of the form, and below it the note "Te escribimos por WhatsApp para confirmar antes de publicarlo."

**Its errors.** An answer with field errors opens with the error summary of `base-layout`, headed "Revisa 1 dato para registrar tu negocio" or "Revisa <n> datos para registrar tu negocio". This amends "Every check of the registration form is the server's, with fixed limits (v2)": the summary takes the `autofocus`, not the first field with an error. Each field keeps its literal error next to it.

A submission that Turnstile refused (`403`) MUST come back with a notice at the top that takes the focus, with "No pudimos comprobar que eres una persona" and "Tus datos siguen aquí. Vuelve a tocar «Registrar mi negocio» y, si sigue fallando, recarga la página.", and with everything the owner wrote. A filled trap field uses the same focused notice with its own title and retry text. Client-side failures in the widget use the message next to it defined in "Turnstile is checked on the server, fails closed and has a switch in the database (v2)". The other errors of no field (`413`, `429`, `500`, `502`, `503`) show their existing messages in the same notice.

A request body refused before it can be read (`413`) shows the focused notice without a draft or an invalid field. A photo received by the action that exceeds the photo limit still gets the error next to its field and keeps the draft.

#### Scenario: the page

- **WHEN** an owner opens `/hidalgo/tizayuca/registro`
- **THEN** they see "Registra tu negocio gratis", "Un par de minutos, sin cuenta ni contraseña. Solo lo marcado como opcional puedes dejarlo en blanco.", the five blocks "Tu negocio", "Cómo te contactan", "Dónde estás", "Cuéntales más" and "Foto", "Qué pasa con tus datos", "Registrar mi negocio" and "Así funciona" with its three steps

#### Scenario: the WhatsApp prefix

- **WHEN** an owner types "7719990101" after the "+52" shown before the field, or "+52 771 999 0101" in it
- **THEN** both are saved as `7719990101`

#### Scenario: the summary of a registration

- **WHEN** the form comes back with three errors
- **THEN** the focus is on "Revisa 3 datos para registrar tu negocio", whose three links lead to the fields in the order of the screen

#### Scenario: Turnstile refused it

- **WHEN** Turnstile refuses a registration
- **THEN** the answer, `403`, opens with "No pudimos comprobar que eres una persona" and "Tus datos siguen aquí. Vuelve a tocar «Registrar mi negocio» y, si sigue fallando, recarga la página.", with the focus on that notice and every field as the owner wrote it

### Requirement: The category is chosen from option cards (v2)

Added in v2 — source: decision of the product owner, 2026-12-10 (redesign). It amends "Required and optional form fields", whose category was a closed list in a select, and its scenario "closed catalogue lists" for the category. The registration, the edit form and the panel's rectification form share it.

"¿A qué se dedica?" MUST be a group of radio buttons drawn as option cards: a `fieldset` whose `legend` is "¿A qué se dedica?", with one option per category of the catalogue, in catalogue order. Each option shows the category's icon (decorative) and its name, and its whole card is its target, at least 44px tall. Every option is in view at once: two columns on a phone, four from a desktop. A new registration has none chosen. The edit and rectification forms open with the card's category chosen, and a form that comes back has the category it sent. Each option sends the category's slug, and the server checks it as before. Without a category the group shows "Elige una categoría" below its options, and the summary's link leads to its first option.

The example inside "¿Qué ofreces?" follows the chosen option ("The "¿Qué ofreces?" example adapts to the chosen category"). With JavaScript, the registration form's script changes it as soon as an option is chosen, without erasing what was written. Without it, the generic example shows until the form comes back, and then the server writes the chosen category's.

The category radios MUST expose their required state while the form uses `novalidate`. On an error the group and its radios carry `aria-invalid="true"`, each radio describes the group error, and the option cards use the error border.

#### Scenario: the eight options

- **WHEN** an owner opens the registration
- **THEN** "¿A qué se dedica?" offers the 8 categories as option cards, with their icons and none chosen, all in view without opening anything

#### Scenario: choosing one

- **WHEN** the owner taps the card of "Servicios del hogar", with JavaScript on
- **THEN** it is chosen, and "¿Qué ofreces?" shows "ej. plomería, destape de drenajes, bombas de agua"

#### Scenario: the edit form

- **WHEN** the owner of a card of "Belleza" opens their management link
- **THEN** the card of "Belleza" is chosen

### Requirement: The registration has no "Dejar mi ficha sin foto", and a resubmission keeps only the photo it sends (v2)

Added in v2 — source: decision of the product owner, 2026-12-10 (redesign). The checkbox only mattered to the resubmission of a rejected card, and it confused everyone else.

It takes the place of "Resubmission after a rejection allows changing or removing the photo". It amends "The photo field explains the PRD §6.1 policy and opens the phone gallery", whose paragraph and scenario on "Dejar mi ficha sin foto" no longer apply to the registration. The edit form keeps the checkbox ("The edit of a card may change its photo, which reaches the card only when the edit is applied (v2)"), and so does the panel's rectification.

The registration form MUST NOT offer "Dejar mi ficha sin foto" or any other way to remove a photo. Its photo field is the same for everyone, so it still gives away nothing about whether a number already had a card.

A resubmission of a rejected card MUST leave the card with exactly the photo the submission sends, as it leaves every other field with what the submission sends:

- **with a file**, the new photo, stored through `storePhoto` after every other check, replaces the card's photo;
- **without a file**, the card ends up without a photo.

Either way, a photo the card stops naming has its objects deleted after the save, through `removePhoto` with the environment's bucket, as a replaced photo is today. A deletion that fails does not fail the resubmission and leaves the objects to the orphan-photo sweep.

The resubmission comes from an anonymous form that shows nothing of the rejected card, so the person sending it fills every field again. Keeping a photo they cannot see and did not send would publish, on approval, something the resubmission did not ask for. The rejection may also have been about that very photo. A resubmission refused by any check keeps the rejected card and its photo as they were.

#### Scenario: no checkbox

- **WHEN** an owner opens the registration form
- **THEN** the photo block has the file field and its policy, and no "Dejar mi ficha sin foto"

#### Scenario: a resubmission with a new photo

- **WHEN** a rejected card with a photo is resubmitted with another photo
- **THEN** the card ends up in review with the new photo, the objects of the earlier one are deleted, and the owner sees the usual thank-you page

#### Scenario: a resubmission without a photo

- **WHEN** a rejected card with a photo is resubmitted without a file
- **THEN** the card ends up in review without a photo, and the objects of the photo it had are deleted

#### Scenario: a refused resubmission

- **WHEN** a resubmission with a photo is refused by the trap field, Turnstile, a field, the quota or its photo
- **THEN** the rejected card keeps its data and its photo, and no new object is left stored

### Requirement: The registration's thank-you page shows the steps that follow (v2)

Added in v2 — source: decision of the product owner, 2026-12-10 (redesign). It amends "The registration page of a locality lives under it, and lands on its thank-you page (v2)", whose page showed the message as its `h1` and "Volver al inicio" and nothing else. It amends "A successful submission queues the business and shows the thank-you screen" in the same way: its message is now split between the `h1` and the text below it. Its title, its headers, its `noindex` and its address do not change.

The thank-you page MUST show, in this order:

- a yellow circle with a check mark, which is decorative;
- the `h1` "¡Gracias! Tu negocio está en revisión";
- the text "Te contactaremos por WhatsApp para confirmar tus datos antes de publicarlo.";
- an ordered list of three steps, the first marked as done in text and not by colour alone: "Recibimos tu registro", "Te escribimos por WhatsApp para confirmar tus datos" and "Publicamos tu ficha y te mandamos su link";
- the secondary button "Volver al inicio", to the home of the locality.

A resubmission sees the same page.

#### Scenario: after registering

- **WHEN** an owner's registration is received
- **THEN** the `303` leads to `/hidalgo/tizayuca/registro/gracias`, which shows "¡Gracias! Tu negocio está en revisión", "Te contactaremos por WhatsApp para confirmar tus datos antes de publicarlo.", the three steps with the first done, and "Volver al inicio"

### Requirement: The edit page shows the card's photo, and its form keeps the registration's fields in four blocks (v2)

Added in v2 — source: decision of the product owner, 2026-12-10 (redesign). It amends several requirements:

- "The management link opens the card in edit mode with the same prefilled form": how the form is grouped.
- "The edit mode of a locality lives under it, and lands on its confirmation (v2)": what the page reads, and the confirmation's `h1`.
- "Sending the edit does not touch the public card: it creates a pending edit": the confirmation's message, now split between the `h1` and the text below it.

The edit form stays the registration's, with its fields, checks, messages, Turnstile and quotas. The edit mode keeps its headers, its `noindex, nofollow` and its referrer policy.

**The page.** The edit page MUST show, in this order:

- a link "Ver mi ficha" to the card's current public address;
- the `h1` "Edita tu ficha";
- its phrase "Cambia lo que necesites y lo revisamos antes de publicarlo. Mientras tanto tu ficha sigue como está.";
- the form, in four unnumbered blocks:
  - **"Lo básico"**: name, category, WhatsApp, landline;
  - **"Dónde está"**: postal code, zone, the field of a zone that does not appear, address or references;
  - **"Detalles"**: "¿Qué ofreces?", opening hours, Facebook, delivery;
  - **"Foto"**.
- the note on the privacy notice, which takes the consent block's place;
- "Enviar cambios", and next to it the link "Cancelar", which leads to the card's public address too.

**Its photo.** The block "Foto" MUST show the card's photo as it is published, its `card` variant through `businessPhoto`, with "Foto de <nombre del negocio>". A card without a photo shows its initials on its category's colour, with "Ahora no tiene foto" and "En el directorio se muestran sus iniciales." Then come the photo field, its policy and "Dejar mi ficha sin foto". A new photo of a waiting edit is never shown: no page outside the panel names a photo that is not published. The page MAY read the card's photo key for this alone, and still reads nothing else outside the form.

The query that reads the owner's form and photo key MUST check that the card is still published and its current fingerprint still matches the resolved link. If that check fails, the response is the same edit-mode 404 as a link that did not resolve.

**Its errors.** An answer with field errors opens with the error summary of `base-layout`, headed "Revisa 1 dato para enviar tus cambios" or "Revisa <n> datos para enviar tus cambios". A submission that Turnstile refused comes back with the notice of the registration, whose second line says «Enviar cambios» instead of «Registrar mi negocio».

**The confirmation.** It MUST show the circle of the registration's thank-you page, the `h1` "¡Gracias! Ya recibimos tus cambios", the text "Los revisamos y en cuanto los aprobemos tu ficha se actualiza. Mientras tanto sigue publicada como está." and the secondary button "Volver al inicio". The redesign's "Ver mi ficha" is not adopted there: the confirmation carries no token and reads nothing, so it does not know the card.

#### Scenario: the edit page

- **WHEN** the owner of a published card with a photo opens their management link
- **THEN** they see "Ver mi ficha", "Edita tu ficha", the four blocks prefilled, their photo in "Foto" with "Dejar mi ficha sin foto", "Enviar cambios" and "Cancelar"

#### Scenario: a card without a photo

- **WHEN** the owner of a card without a photo opens their link
- **THEN** "Foto" shows their initials, "Ahora no tiene foto" and "En el directorio se muestran sus iniciales."

#### Scenario: the confirmation

- **WHEN** the owner sends their changes
- **THEN** the confirmation shows "¡Gracias! Ya recibimos tus cambios", its text and "Volver al inicio", and carries nothing of the card
