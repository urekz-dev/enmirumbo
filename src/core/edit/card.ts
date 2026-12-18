// What the edit form of a card is built from (docs/specs/business-registration.md,
// "The management link opens the card in edit mode with the same prefilled
// form" and "Sending changes when others are already waiting replaces the
// previous ones"): the card's editable fields as they are published, the edit
// it has waiting for review, if any, and the catalogue its submissions are
// checked against. The page reads it to render the form, and the action to
// validate a submission, so both see the same catalogue.
//
// Only the fields of the form are read, and the card's photo key, which the
// photo block of the edit page shows as it is published (business-
// registration, "The edit page shows the card's photo, and its form keeps the
// registration's fields in four blocks (v2)"): never the status, the origin,
// the trades, the dates, the consent record or the link fingerprint, so
// nothing the form does not show can leave in its page.
//
// Binding: HYPERDRIVE_FRESH. The edit mode is a verification flow and
// follows writes: the owner's own last edit must be there when they come back.
import { and, eq, type SQL } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { businesses, pendingEdits } from "../db/schema/index.ts";
import type { ServedLocality } from "../locality/served.ts";
import { openLinkCondition, type OpenLink } from "../management-link/link.ts";
import { type RegistrationCatalogue, registrationCatalogue } from "../registration/catalogue.ts";
import type { EditableFields, WaitingEditFields } from "./submission.ts";

/** The columns of the form, in a business or a pending edit. */
function formColumns(table: typeof businesses | typeof pendingEdits) {
  return {
    name: table.name,
    categoryId: table.categoryId,
    whatsapp: table.whatsapp,
    postalCode: table.postalCode,
    zoneId: table.zoneId,
    zoneOther: table.zoneOther,
    whatYouOffer: table.whatYouOffer,
    homeDelivery: table.homeDelivery,
    landline: table.landline,
    address: table.address,
    openingHours: table.openingHours,
    facebookUrl: table.facebookUrl,
  };
}

/** The published card the link opens, as the page shows it. */
export interface EditedCard {
  /** Its current public address, which "Ver mi ficha" and "Cancelar" lead to. */
  href: string;
  /** Its published name, for the photo's alternative text and its initials. */
  name: string;
  /** Its category's slug, for the colour behind its initials. */
  categorySlug: string | null;
  /** Its stored photo reference, as published. */
  photoKey: string | null;
}

export interface EditForm {
  /** The card's editable fields, as they are published. */
  card: EditableFields;
  /** The edit the card has waiting for review, or null. */
  waiting: WaitingEditFields | null;
  /**
   * The card's stored photo reference, uninterpreted: only src/lib/media.ts
   * turns it into an address. Never a waiting edit's new photo.
   */
  photoKey: string | null;
  /**
   * The categories and the visible zones of the locality, and the zones the
   * card and its waiting edit name even when hidden since: a field left as it
   * was keeps its zone.
   */
  catalogue: RegistrationCatalogue;
}

type FormLocality = Pick<ServedLocality, "code" | "name">;

/** The owner's form, only while the resolved link still opens the published card. */
export async function editForm(
  db: Db,
  locality: FormLocality,
  link: OpenLink,
): Promise<EditForm | null> {
  return readEditForm(
    db,
    locality,
    link.businessId,
    openLinkCondition(locality.code, link.fingerprint),
  );
}

/** The form of an authorized panel rectification, for a card in any status. */
export async function panelEditForm(
  db: Db,
  locality: FormLocality,
  businessId: string,
  alsoZoneIds: readonly number[] = [],
): Promise<EditForm | null> {
  return readEditForm(
    db,
    locality,
    businessId,
    eq(businesses.localityCode, locality.code),
    alsoZoneIds,
  );
}

async function readEditForm(
  db: Db,
  locality: FormLocality,
  businessId: string,
  condition: SQL,
  alsoZoneIds: readonly number[] = [],
): Promise<EditForm | null> {
  const [row] = await db
    .select({ ...formColumns(businesses), photoKey: businesses.photoKey })
    .from(businesses)
    .where(and(eq(businesses.id, businessId), condition));
  if (row === undefined) return null;
  const { photoKey, ...card } = row;
  const [waiting] = await db
    .select({ ...formColumns(pendingEdits), photoChange: pendingEdits.photoChange })
    .from(pendingEdits)
    .where(and(eq(pendingEdits.businessId, businessId), eq(pendingEdits.status, "pending")));
  const catalogue = await registrationCatalogue(db, locality, [
    card.zoneId,
    waiting?.zoneId ?? null,
    ...alsoZoneIds,
  ]);
  return { card, waiting: waiting ?? null, photoKey, catalogue };
}
