// Published project contact data and the publication date of the reviewed legal texts.
export const RESPONSIBLE_NAME = "Jorge Luis Pilo Torres";
export const RESPONSIBLE_ADDRESS =
  "Mandarina, edificio 17, departamento 102, Unidad Las Cañas, Jojutla, Morelos, C.P. 62900";
export const DIRECTORY_WHATSAPP = "779 102 6807";
export const PUBLICATION_DATE = "11 de diciembre de 2026";
export const DIRECTORY_EMAIL = "contacto@enmirumbo.com";

/** No project contact data remains to be supplied. */
export const PENDING_PLACEHOLDERS: readonly string[] = [];

/** Historical mark retained for the version guard; the reviewed texts do not publish it. */
export const DRAFT_MARK =
  "Ojo: este texto todavía es un borrador. Nos faltan los datos que ves entre corchetes y la revisión legal antes de que el directorio se lance.";

/** Null for the completed reviewed texts. */
export const PUBLISHED_DRAFT_MARK: string | null =
  PENDING_PLACEHOLDERS.length > 0 ? DRAFT_MARK : null;

/** A commitment the published texts make that the system does not yet keep. */
export interface OperationalPendingItem {
  commitment: string;
  today: string;
  /** The work item identifying the gap or its follow-up. */
  tickets: string;
}

/** Manual duties are in README Operations; only unfulfilled system commitments belong here. */
export const OPERATIONAL_PENDING_ITEMS: readonly OperationalPendingItem[] = [
  {
    commitment:
      "The terms license the card's photo and texts for at most five years, renewed whenever the business updates its card, and end the license on a takedown request.",
    today:
      "The panel handles takedown requests, but no license renewal date or five-year expiry check stops serving an unchanged published card when its license ends.",
    tickets: "EMR-78 (honor the five-year license)",
  },
];
