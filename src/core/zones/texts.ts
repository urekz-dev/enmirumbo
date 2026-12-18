// The copy of the zones screen of the panel (docs/specs/admin-review.md, "The
// admin can hide and rename the zones of a locality (v2)" and "The admin can
// add a zone to a locality (v2)"). The literal of "The panel says that a
// change takes up to a minute to reach the site (v2)" is the panel's one
// copy, PUBLIC_DELAY in ../review/texts.ts. The literals the specification
// quotes are written here exactly as it quotes them, and the tests compare
// them character by character. Colloquial Mexican Spanish. Pure.
import type { ConflictingPage, NameProblem } from "./rules.ts";
import { MAX_ZONE_NAME_LENGTH } from "./rules.ts";

export const ZONES_TITLE = "Colonias";
/** The entry to the screen, from the queue. */
export const MANAGE_ZONES = "Administrar colonias";

/** "Colonias de Tizayuca", the municipality from the locality record. */
export function zonesHeading(localityName: string): string {
  return `Colonias de ${localityName}`;
}

export const ZONES_INTRO =
  "Son las que aparecen en el registro. Una colonia oculta deja de ofrecerse, pero sus negocios no cambian.";

// The search (admin-review, "The zones are searched on the server and listed
// as a table (v2)").
export const SEARCH_LABEL = "Buscar colonia";
export const SEARCH_BUTTON = "Buscar";
export const NO_RESULTS = "No encontramos colonias con esa búsqueda.";
export const CLEAR_SEARCH = "Quitar la búsqueda";

// The table.
export const ZONE_COLUMN = "Colonia";
export const VISIBILITY_COLUMN = "En el registro";
export const ACTIONS_COLUMN = "Acciones";
export const VISIBLE_TAG = "Visible";

// Adding.
export const ADD_HEADING = "Agregar colonia";
export const ADD_HELP =
  "Escríbela como la conocen los vecinos. Si alguien registró «Mi colonia no aparece», aquí la das de alta.";
export const NAME_LABEL = "Nombre";
export const TYPE_LABEL = "Tipo";
export const TYPE_PLACEHOLDER = "Elige el tipo";
export const POSTAL_CODE_LABEL = "Código postal";
export const POSTAL_CODE_HELP =
  "El del catálogo de SEPOMEX, si ya la tiene; si no, el que usan sus vecinos. El formulario de registro ofrece cada colonia con su código postal.";
export const ADD_BUTTON = "Agregar colonia";

// The list.
export const LIST_HEADING = "Las colonias";
export const ZONES_EMPTY = "Este municipio todavía no tiene colonias.";
export const HIDDEN_TAG = "Oculta";
export const HIDE_BUTTON = "Ocultar";
export const SHOW_BUTTON = "Mostrar";
export const RENAME_SUMMARY = "Renombrar";
export const NEW_NAME_LABEL = "Nombre nuevo";
export const RENAME_BUTTON = "Guardar el nombre";

/** "Tipo: Fraccionamiento". */
export function typeText(type: string): string {
  return `${TYPE_LABEL}: ${type}`;
}

/** "Código postal: 43808", or that a zone added before zones had one has none. */
export function postalCodeText(postalCode: string | null): string {
  return `${POSTAL_CODE_LABEL}: ${postalCode ?? "sin registrar"}`;
}

/** "En la URL: huicalco": the slug, which a rename never changes. */
export function slugText(slug: string): string {
  return `En la URL: ${slug}`;
}

/** "105 colonias, 2 ocultas" / "1 colonia" (./search.ts, which the screen's script bundles). */
export { zonesCountText } from "./search.ts";

// The errors, next to their field.
export const NAME_REQUIRED = "Escribe el nombre de la colonia.";
export const NAME_TOO_LONG = `Deja el nombre en ${MAX_ZONE_NAME_LENGTH} caracteres o menos.`;
export const NAME_NO_LETTERS = "Escribe el nombre con letras o números.";
export const NAME_NO_SLUG =
  "Ese nombre tiene letras que no caben en una URL. Escríbelo con las letras del español, números y espacios.";
export const TYPE_REQUIRED = "Elige el tipo de la colonia.";
export const POSTAL_CODE_REQUIRED = "Escribe el código postal de la colonia.";
export const POSTAL_CODE_INVALID = "El código postal son 5 números, sin espacios.";
/** A submission the screen could not save, for a reason that is not the form's. */
export const GENERAL_ERROR = "No se pudo guardar el cambio. Vuelve a intentarlo.";

/** What else a URL of the new zone would be, in words. */
function pageText(page: ConflictingPage): string {
  switch (page.kind) {
    case "reserved":
      return "una página propia del sitio";
    case "category":
      return `la categoría «${page.name}»`;
    case "trade":
      return `el giro «${page.name}»`;
    case "zone":
      return `la colonia «${page.name}»`;
    case "trade+zone":
      return `la del giro «${page.trade}» en «${page.zone}»`;
  }
}

/** What the form says next to the name, for each problem. */
export function nameProblemText(problem: NameProblem, name: string, type: string | null): string {
  switch (problem.kind) {
    case "required":
      return NAME_REQUIRED;
    case "too-long":
      return NAME_TOO_LONG;
    case "no-letters":
      return NAME_NO_LETTERS;
    case "no-slug":
      return NAME_NO_SLUG;
    case "slug-taken":
      return `Ya hay una colonia con esa misma URL (${problem.slug}): «${problem.zone}». Si es la misma, búscala en la lista para mostrarla o cambiarle el nombre; si es otra, ponle un nombre distinto.`;
    case "url-conflict": {
      const whose =
        problem.trade === null ? "" : ` (la del giro «${problem.trade}» en esta colonia)`;
      const example = type === null ? "" : `; por ejemplo, con su tipo adelante: «${type} ${name}»`;
      return `Con ese nombre, la URL «${problem.segment}»${whose} se confundiría con ${pageText(problem.other)}. Ponle otro nombre${example}.`;
    }
    case "display-clash":
      return `Ya hay otra colonia que se vería igual: «${problem.displayName}». Ponle un nombre distinto.`;
  }
}
