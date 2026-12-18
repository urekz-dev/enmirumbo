// The copy of the admin panel's review screens (docs/specs/admin-review.md):
// the queue, "Todos los negocios", the detail of a registration and the
// detail of a pending edit. The literals the specification quotes are written
// here exactly as it quotes them, and the tests compare them character by
// character; the rest is the prototype's copy, one to one. Colloquial Mexican
// Spanish, the brand always "enmirumbo". Pure.
import {
  type AuditAction,
  type BusinessOrigin,
  type BusinessStatus,
  SCHEDULED_JOB_ACTOR,
} from "../db/schema/index.ts";
import type { StatusFilter } from "./paths.ts";

// The queue ("Review queue with the pending registrations, oldest first",
// "Visible indicator for registrations waiting more than 48 hours", "The
// queue tells which businesses have unattended reports").
export const QUEUE_HEADING = "Por revisar";
export const QUEUE_INTRO = "Lo más antiguo va primero. La meta es no pasar de 48 horas.";
export const QUEUE_EMPTY_HEADING = "Todo al día";
export const QUEUE_EMPTY = "No hay registros esperando.";
export const PENDING_HEADING = "Pendientes";
/** The cards of the queue's summary (admin-review, "The queue opens with a summary of what waits and how much is late (v2)"). */
export const SUMMARY_REGISTRATIONS = "Registros nuevos";
export const SUMMARY_EDITS = "Cambios de dueños";
export const SUMMARY_REPORTS = "Reportes de vecinos";
export const SUMMARY_ON_TIME = "Al día";

/** "1 lleva más de 48 horas" / "<n> llevan más de 48 horas", below a card of the summary. */
export function lateCountText(count: number): string {
  return count === 1 ? "1 lleva más de 48 horas" : `${count} llevan más de 48 horas`;
}
export const NEW_REGISTRATION_TAG = "Alta nueva";
export const EDIT_TAG = "Edición";
export const UNPUBLISHED_TAG = "Ya estaba publicada, la despublicaste";
export const OVERDUE_TAG = "Lleva más de 48 horas";
export const REVIEW_LINK = "Revisar";
export const SEE_ALL_BUSINESSES = "Ver todos los negocios";
export const REPORTED_HEADING = "Negocios reportados";
export const SEE_REPORTS = "Ver reportes";

/** "1 negocio tiene reportes sin atender." / "<n> negocios tienen reportes sin atender." */
export function reportedCountText(count: number): string {
  return count === 1
    ? "1 negocio tiene reportes sin atender."
    : `${count} negocios tienen reportes sin atender.`;
}

/** "1 reporte sin atender" / "<n> reportes sin atender". */
export function pendingReportsText(count: number): string {
  return count === 1 ? "1 reporte sin atender" : `${count} reportes sin atender`;
}

// "Todos los negocios" ("'Todos los negocios' view with the status in sight
// and an entry to the detail", "The listing is filtered by status without
// leaving the view", "The listing is cut into pages and does not degrade when
// there are many records", "The queue has a visible entry to the listing, and
// the listing returns to the queue", "The listing searches by name or
// WhatsApp (v2)").
export const BUSINESSES_HEADING = "Todos los negocios";
export const SEE_DETAIL = "Ver";
export const BACK_TO_QUEUE = "Volver a la cola";
export const BACK_TO_LIST = "Volver a todos los negocios";

/** The accessible name of a row's "Ver": "Ver detalle de <nombre del negocio>". */
export function seeDetailLabel(name: string): string {
  return `Ver detalle de ${name}`;
}

/** The columns of the table of "Todos los negocios". */
export const LIST_COLUMNS = {
  business: "Negocio",
  registered: "Se registró",
  status: "Estado",
  action: "Acción",
} as const;
export const FILTER_BY_STATUS = "Filtrar por estado";
export const LIST_EMPTY = "Todavía no hay negocios registrados.";
export const FILTER_EMPTY = "No hay negocios con ese estado.";
export const SEARCH_EMPTY = "No encontramos negocios con esa búsqueda.";
export const SEARCH_LABEL = "Buscar por nombre o WhatsApp";
export const SEARCH_BUTTON = "Buscar";
export const CLEAR_SEARCH = "Quitar la búsqueda";
export const OLDER_PAGE = "Ver más antiguos";
export const NEWER_PAGE = "Ver más nuevos";
/** The name of the pagination's navigation, for screen readers. */
export const PAGES_LABEL = "Páginas de la lista";

/** "1 negocio en esta lista" / "<n> negocios en esta lista". */
export function listCountText(count: number): string {
  return count === 1 ? "1 negocio en esta lista" : `${count} negocios en esta lista`;
}

/** "Página 2 de 5". */
export function pageOfText(page: number, pages: number): string {
  return `Página ${page} de ${pages}`;
}

/** The options of "Filtrar por estado". */
export const STATUS_FILTER_TEXT: Readonly<Record<StatusFilter, string>> = {
  all: "Todos",
  in_review: "En revisión",
  published: "Publicados",
  rejected: "Rechazados",
};

/** The status of a card in words, as a row of the list and the detail write it. */
export const STATUS_TEXT: Readonly<Record<BusinessStatus, string>> = {
  in_review: "En revisión",
  published: "Publicado",
  rejected: "Rechazado",
};

// The locality filter ("The panel filters by locality, and the filter is
// hidden while there is one (v2)").
export const FILTER_BY_LOCALITY = "Filtrar por municipio";
export const ALL_LOCALITIES = "Todos";

/** A locality as the filter and the rows name it: "Tizayuca, Hidalgo". */
export function localityText(locality: { name: string; stateName: string }): string {
  return `${locality.name}, ${locality.stateName}`;
}

// The detail of a registration ("Registration detail with all the captured
// data, only inside the panel", "The business detail lists its unattended
// reports", "Verification button that opens WhatsApp with a prefilled
// message").
export const REGISTRATION_TITLE = "Detalle del registro";
export const PHOTO_LABEL = "Foto del negocio";
export const NO_PHOTO = "Sin foto";
export const NOT_CAPTURED = "No capturado";
export const PUBLIC_DATA_HEADING = "Lo que verá el público";
export const INTERNAL_DATA_HEADING = "Solo para el panel";
export const CONTACT_HEADING = "Contacto y edición";
export const EDIT_CARD = "Editar ficha";
export const COPY_DATA = "Mandarle copia de sus datos por WhatsApp";
/** A wait past the goal, said in words next to the date it is counted from. */
export const OVERDUE_NOTE = "lleva más de 48 horas";

/** The line under the name of a card: "<categoría> · <origen>". */
export function cardSubtitle(category: string, origin: string): string {
  return `${category} · ${origin}`;
}

/** What a rejected card's detail says of its automatic deletion, the date already in full. */
export function rejectedPurgeText(date: string): string {
  return `Si el dueño corrige y vuelve a enviar, regresa a la cola. Si no, sus datos se borran solos el ${date}.`;
}
export const UNPUBLISHED_AT_LABEL = "Cuándo la despublicaste";
export const UNPUBLISH_REASON_LABEL = "Por qué la despublicaste";
export const PENDING_REPORTS_HEADING = "Reportes sin atender";
export const VERIFY_BUTTON = "Escribirle por WhatsApp";

/** The fields of a card, labelled as the detail and the comparison label them. */
export const FIELD_LABELS = {
  name: "Nombre",
  category: "Categoría",
  whatsapp: "WhatsApp",
  postalCode: "Código postal",
  zone: "Colonia",
  whatYouOffer: "¿Qué ofreces?",
  homeDelivery: "¿Hace entregas o va a domicilio?",
  landline: "Teléfono fijo",
  address: "Dirección o referencias",
  openingHours: "Horario",
  facebookUrl: "Página que registró",
  photo: PHOTO_LABEL,
  status: "Estado",
  origin: "Origen",
  registeredAt: "Fecha de registro",
  consent: "Consentimiento del aviso de privacidad",
  publishedAt: "Fecha de publicación",
  rejectedAt: "Fecha de rechazo",
  rejectionReason: "Motivo del rechazo",
} as const;

/** Whether the business delivers or goes to the customer's home, in words. */
export function yesNo(value: boolean): string {
  return value ? "Sí" : "No";
}

/** The origin of a card, in the words of the approval form. */
export const ORIGIN_TEXT: Readonly<Record<BusinessOrigin, string>> = {
  organic: "Se registró solo",
  seeded: "Lo sembramos nosotros",
};

/** The free text of a zone "Otra", marked as such: the admin normalizes it on approving. */
export function otherZoneText(text: string): string {
  return `${text} (escrita como "Otra", sin normalizar)`;
}

/**
 * The consent record: its date and, in brackets, the version of the notice
 * accepted, "3 de septiembre de 2026 (versión 1)"; a card from before
 * versioning says "versión no registrada", never an invented version.
 */
export function consentText(date: string, version: string | null): string {
  return `${date} (${version === null ? "versión no registrada" : `versión ${version}`})`;
}

/**
 * The label of a re-acceptance: the verifiable fact, a resubmission of the
 * public form accepted version N, never attributed to the data subject.
 */
export function reconsentLabel(version: string): string {
  return `El reenvío aceptó la versión ${version} del aviso`;
}

/** That the card has a management link, and since when; never the link (the prototype's copy). */
export function managementLinkText(date: string): string {
  return `Tiene enlace de gestión, generado el ${date}.`;
}

/** A stored WhatsApp that is not ten national digits, shown as stored, with no button. */
export function unlinkedWhatsappText(whatsapp: string): string {
  return `WhatsApp registrado: ${whatsapp} (no se pudo generar el enlace)`;
}

// The detail of a pending edit ("The pending edit detail compares what is
// published with what is proposed"; "A pending edit is resolved only once and
// only if it is still the latest").
export const EDIT_HEADING = "Cambios por revisar";
export const PUBLISHED_COLUMN = "Lo que está publicado";
export const PROPOSED_COLUMN = "Lo que quiere cambiar";
export const CHANGED_TAG = "Cambió";
export const WHATSAPP_CHANGE_WARNING =
  "Ojo: está cambiando su WhatsApp. Confirma con el número nuevo antes de aplicar.";
export const EDIT_ALREADY_RESOLVED = "Estos cambios ya los habías resuelto.";
export const EDIT_SUPERSEDED =
  "Estos cambios ya no son los últimos: el negocio mandó otros más nuevos.";
/** What a resolved edit that replaced the photo proposed, once its photo is no longer the edit's. */
export const NEW_PHOTO = "Una foto nueva";

// The resubmission of a rejected card (decision of the product owner,
// 2026-10-18: "Reenvío", and the reason of the rejection it answers).
export const RESUBMISSION_TAG = "Reenvío";

/** The reason of the rejection a resubmission answered, as the detail says it. */
export function previousRejectionText(reason: string): string {
  return `La rechazaste antes por: ${reason}`;
}

/** When that rejection was, the moment already in its locality's time zone. */
export function previousRejectedAtText(at: string): string {
  return `Fue el ${at}.`;
}

// Approving ("Approving assigns trades, normalizes the zone, marks the origin
// and publishes the card", "On approving, an offer is made to notify the
// business by WhatsApp with its card link and its management link").
export const APPROVE_HEADING = "Aprobar y publicar";
export const TRADES_LABEL = "Giros (de 1 a 3, o ninguno si no embona)";
export const ZONE_LABEL = "¿En qué colonia está?";
export const ZONE_PLACEHOLDER = "Elige la colonia";
export const ORIGIN_LABEL = "¿De dónde salió?";
export const APPROVE_BUTTON = "Aprobar y publicar";
export const TOO_MANY_TRADES = "Elige máximo 3 giros";
export const OTHER_CATEGORY_TRADES = "Elige giros de la categoría de este negocio";
export const APPROVAL_CATEGORY_CHANGED =
  "Cambió la categoría de este negocio. Revisa los giros y vuelve a aprobar.";
export const NO_TRADES_IN_CATEGORY = "Esta categoría no tiene giros; se publica sin giros.";

/** A trade the card already has from another category, as the approval offers it. */
export function otherCategoryTrade(name: string): string {
  return `${name} (de otra categoría)`;
}
export const ZONE_REQUIRED = "Elige la colonia de este negocio";
export const APPROVED = "Ya quedó publicado.";
export const NOTIFY_BUTTON = "Avisarle por WhatsApp";
/**
 * After every action of the panel that changes what the public pages show
 * ("The panel says that a change takes up to a minute to reach the site
 * (v2)"): approving and applying an edit here, and the zones screen
 * (../zones/texts.ts). Written once for the whole panel.
 */
export const PUBLIC_DELAY = "Listo. El cambio puede tardar hasta un minuto en verse en el sitio.";
/**
 * The site has no public origin to build the card's link with (a deployed
 * environment without SITE_URL): the card is published all the same, and the
 * panel says so instead of sending a local address (the prototype's copy).
 */
export const NO_SITE_URL =
  "No se pudo armar el link de la ficha porque falta configurar la dirección pública del sitio. El negocio ya quedó publicado; avísale cuando esté configurada.";

/** A hidden zone among the approval's options, by its display name, marked. */
export function hiddenZoneOption(displayName: string): string {
  return `${displayName} (oculta)`;
}

/** The management link of the notice is shown only on this screen. */
export const LINK_SHOWN_ONCE = "Mándale el mensaje ahora: este enlace solo se ve aquí.";

/** The free text of a zone "Otra", exactly as the business wrote it, above the zone list. */
export function otherZoneWrittenText(text: string): string {
  return `El negocio escribió su colonia como "Otra": ${text}`;
}

// Rejecting ("Rejecting requires a reason, stores it with its date and offers
// to notify by WhatsApp", "A rejection reason is never silently trimmed (v2)").
export const REJECT_HEADING = "Rechazar";
export const REJECT_REASON_LABEL = "¿Por qué lo rechazas?";
export const REJECT_BUTTON = "Rechazar registro";
export const REJECT_REASON_REQUIRED = "Escribe por qué lo rechazas";
export const REJECTED = "Registro rechazado.";

/** A reason over the limit, refused instead of trimmed: it travels whole to the business. */
export function reasonTooLongText(limit: number): string {
  return `El motivo no puede pasar de ${limit} caracteres. Recórtalo un poco: así, completo, es como le va a llegar al negocio.`;
}

// "A transition is only applied to a registration that is still in review".
export const ALREADY_RESOLVED = "Este registro ya lo habías resuelto.";

// Attending a report ("Marking a report as attended, only once").
export const ATTEND_BUTTON = "Marcar como atendido";
export const REPORT_ATTENDED = "Reporte atendido.";
export const REPORT_ALREADY_ATTENDED = "Este reporte ya lo habías atendido.";

// Applying a pending edit ("Applying the pending edit updates the published
// card and only that"): its form, what stops it and its confirmation.
export const APPLY_HEADING = "Aplicar los cambios";
export const APPLY_BUTTON = "Aplicar los cambios";
export const EDIT_APPLIED = "Listo, la ficha ya se actualizó.";
export const WHATSAPP_TAKEN_ON_APPLY =
  "Ese número ya está en otra ficha: no se pudieron aplicar los cambios.";
/**
 * The card stopped being published: what did not happen, why, and that
 * nothing was lost (the prototype's copy).
 */
export const EDIT_CARD_UNPUBLISHED =
  "No se aplicó nada: esta ficha ya no está publicada. Los cambios siguen esperando; vuelve a publicarla y aplícalos.";
/**
 * A discard of the changes of a card that stopped being published: refused,
 * because the notice says the card is still published (the panel's copy,
 * decision of 2026-10-18, EMR-48).
 */
export const DISCARD_CARD_UNPUBLISHED =
  "No se descartó nada: esta ficha ya no está publicada. Los cambios siguen esperando; resuélvelos cuando la vuelvas a publicar.";

// Discarding a pending edit ("Discarding the pending edit requires a reason,
// does not touch the card and offers to notify by WhatsApp").
export const DISCARD_HEADING = "Descartar los cambios";
export const DISCARD_REASON_LABEL = "¿Por qué no aplicas los cambios?";
export const DISCARD_BUTTON = "Descartar los cambios";
export const DISCARD_REASON_REQUIRED = "Escribe por qué descartas los cambios";
export const EDIT_DISCARDED = "Cambios descartados.";

/** A decision that could not be saved: nothing was decided (the panel's copy). */
export const SAVE_FAILED = "No se pudo guardar. Vuelve a intentarlo.";

// Unpublishing ("Unpublish a published card, with a mandatory reason and
// conditioned on the status", "On unpublishing, an offer is made to notify
// the business by WhatsApp").
export const UNPUBLISH_HEADING = "Despublicar";
export const UNPUBLISH_QUESTION = "¿Por qué la despublicas?";
/** Next to the label: an internal note must not reach a third party by accident. */
export const UNPUBLISH_REASON_HINT = "Este motivo se le enviará al negocio por WhatsApp.";
export const UNPUBLISH_BUTTON = "Despublicar ficha";
export const UNPUBLISH_REASON_REQUIRED = "Escribe por qué la despublicas";
export const UNPUBLISHED = "Ya la despublicaste.";
export const NOT_PUBLISHED = "Esta ficha ya no estaba publicada.";

// A new management link ("The admin can generate a new link, and the
// previous one stops working").
export const REGENERATE_HEADING = "Enlace de gestión";
/** Above the button: tapping it makes the link the owner has stop working (the panel's copy). */
export const REGENERATE_WARNING =
  "El enlace que tiene ahora el negocio deja de servir en cuanto generes otro.";
export const REGENERATE_BUTTON = "Generar un enlace nuevo";
export const REGENERATED = "Listo, el enlace anterior ya no sirve.";
export const SEND_LINK_BUTTON = "Mandarle el enlace por WhatsApp";
/**
 * The form of a link that was already replaced: sent again (a reload, a tab
 * left open), it issues no other link, so the one just shown stays valid
 * (the panel's copy).
 */
export const LINK_ALREADY_REPLACED =
  "Este enlace ya lo habías cambiado. El último que generaste es el que sirve.";
/**
 * The site has no public origin to build the link with (a deployed
 * environment without SITE_URL): no link is generated, so the one the owner
 * has keeps working (the panel's copy).
 */
export const REGENERATE_NO_SITE_URL =
  "No se pudo generar el enlace porque falta configurar la dirección pública del sitio. El anterior sigue sirviendo.";

// Permanent deletion ("Permanent deletion is confirmed in two steps, by
// typing a word", "Permanent deletion takes everything and leaves no trace of
// personal data"; deployment, "Permanent deletion refuses to claim it deleted
// what it did not delete").
export const DELETE_CONTROL = "Borrar definitivamente";
/** Marks the control as the irreversible action, as text and not only by its border. */
export const IRREVERSIBLE_TAG = "Acción irreversible";
/** The title of the confirmation's document, which names no card. */
export const DELETE_HEADING = "¿Seguro que quieres borrar esta ficha?";
export const DELETE_EXPLANATION =
  "Se borran su registro, sus giros y sus reportes. No hay papelera y no se puede deshacer.";
export const ARCO_TITLE = "Antes de borrar";
export const ARCO_REMINDER =
  "Confirma por WhatsApp, desde el número con el que se registró, que quien lo pide es el dueño. Tienes 20 días hábiles para contestarle.";
/** The word that confirms a deletion, whatever its case and the spaces around it. */
export const DELETE_WORD = "BORRAR";
export const DELETE_WORD_LABEL = `Para confirmar, escribe ${DELETE_WORD}`;
export const DELETE_CONFIRM_BUTTON = "Sí, borrar para siempre";
export const DELETE_CANCEL = "Mejor no, regresar";
export const DELETE_WORD_MISMATCH = `Para borrar, escribe ${DELETE_WORD} en el campo.`;
export const DELETED = "Listo, se borró para siempre";
export const DELETED_DELAY = "El cambio puede tardar hasta un minuto en verse en el sitio.";
export const ALREADY_GONE = "Esta ficha ya no existe.";
export const DELETE_STORAGE_UNREACHABLE =
  "La ficha no se borró: no pude alcanzar el almacén de fotos. Revisa la configuración y vuelve a intentar.";
/**
 * The card's rows could not be deleted after its photos were: nothing of the
 * card is gone but its photos (the panel's copy, decision of 2026-10-18).
 */
export const DELETE_FAILED = "La ficha no se borró: no se pudo guardar. Vuelve a intentarlo.";
/** After DELETE_FAILED, when the card had a photo, which is already gone. */
export const DELETE_FAILED_PHOTO_GONE = "Su foto sí se borró.";
/**
 * The card is deleted, but the cache of the media hostname could not drop its
 * photo yet: the hourly job tries again (decision of the product owner,
 * 2026-10-18). It replaces DELETED, which would claim more than happened.
 */
export const DELETED_PHOTO_CACHED =
  "Borramos la ficha, pero su foto puede seguir viéndose un rato.";
export const DELETED_PHOTO_CACHED_DETAIL =
  "Quien ya tenía el enlace de la foto todavía puede abrirla. La volvemos a quitar cada hora hasta lograrlo.";

/** The heading of the confirmation of a deletion, with the business's name. */
export function deleteHeadingText(businessName: string): string {
  return `¿Borrar «${businessName}» para siempre?`;
}

/** Direct panel rectification (admin-review, F6). */
export const RECTIFICATION_HEADING = "Editar ficha";
export const RECTIFICATION_SUBMIT = "Guardar cambios";
export const RECTIFICATION_SAVED = "Cambios guardados.";
export const RECTIFICATION_NOTE =
  "Lo que guardes aquí cambia la ficha al momento. Los cambios de datos de contacto quedan en la bitácora.";
export const BACK_TO_DETAIL = "Volver al detalle";
export const RECTIFICATION_CANCEL = "Cancelar";
export const RECTIFICATION_WARNING =
  "Este negocio tiene cambios esperando revisión; si los aplicas después, reemplazan lo que cambies aquí.";

// The audit log ("The panel shows the audit log, read-only (v2)"; data-model,
// "The audit log records the destructive actions of the admin (v2)").
export const AUDIT_LOG_HEADING = "Bitácora";
export const AUDIT_LOG_EMPTY = "Todavía no hay movimientos en la bitácora.";
export const SEE_AUDIT_LOG = "Ver la bitácora";
export const AUDIT_LOG_SECTION_HEADING = "Bitácora de esta ficha";
export const AUDIT_LOG_PAGES_LABEL = "Páginas de la bitácora";
export const AUDIT_WHEN_LABEL = "Cuándo";
export const AUDIT_ACTOR_LABEL = "Quién";
export const AUDIT_PREVIOUS_STATUS_LABEL = "Estado anterior";
export const AUDIT_CARD_LABEL = "Ficha";
/** Marks the card of an entry that no longer exists, so only its identifier is shown. */
export const AUDIT_DELETED_TAG = "Ficha borrada";
/** The actor of the entries the scheduled job writes. */
export const AUDIT_SCHEDULED_ACTOR = "Trabajo programado";

/** The action of an entry, in Spanish. */
export const AUDIT_ACTION_TEXT: Readonly<Record<AuditAction, string>> = {
  reject: "Rechazo",
  unpublish: "Despublicación",
  delete: "Borrado definitivo",
  purge: "Purga",
  edit_contact: "Edición de datos de contacto",
};

/** Who did it: the Access email, or "Trabajo programado" for `scheduled-job`. */
export function auditActorText(actor: string): string {
  return actor === SCHEDULED_JOB_ACTOR ? AUDIT_SCHEDULED_ACTOR : actor;
}

/** "1 movimiento en la bitácora" / "<n> movimientos en la bitácora". */
export function auditCountText(count: number): string {
  return count === 1 ? "1 movimiento en la bitácora" : `${count} movimientos en la bitácora`;
}
