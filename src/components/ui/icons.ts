// The icons of the redesign: one SVG sprite (src/assets/icons/sprite.svg, the
// redesign package's iconos.svg as it is), served same-origin as a hashed file
// under /_astro/. The `?url&no-inline` import keeps it a file whatever its
// size, never a data: URL, so the content security policy needs no new source.
// A page draws a symbol with `<use href={symbolHref(id)}>`. The sprite's
// symbol ids are the package's; components name them in English through ICONS.
import spriteUrl from "../../assets/icons/sprite.svg?url&no-inline";

/** The address of one symbol of the sprite. */
export function symbolHref(symbol: string): string {
  return `${spriteUrl}#${symbol}`;
}

/** The interface icons, by English name, to their symbol in the sprite. */
export const ICONS = {
  search: "buscar",
  zone: "colonia",
  hours: "horario",
  call: "llamar",
  directions: "como-llegar",
  whatsapp: "whatsapp",
  delivery: "domicilio",
  report: "reportar",
  upload: "subir",
  external: "externo",
  alert: "alerta",
  done: "listo",
  close: "cerrar",
  next: "siguiente",
  previous: "anterior",
  delete: "borrar",
  document: "documento",
} as const;

export type IconName = keyof typeof ICONS;

/** The symbol of the logo: the route and the pin. */
export const LOGO_SYMBOL = "logo-simbolo";

interface CategoryLook {
  /** The symbol of the category in the sprite. */
  symbol: string;
  /** Its background, a category token (written whole so Tailwind sees it). */
  background: string;
}

/**
 * The icon and background of each category, by its slug
 * (drizzle/0007_categories_trades.sql). A slug that is not here, such as a
 * category added later, looks like "Otro".
 */
export const CATEGORY_LOOKS: Readonly<Record<string, CategoryLook>> = {
  "restaurantes-y-fondas": {
    symbol: "cat-restaurantes",
    background: "bg-category-restaurantes-y-fondas",
  },
  "servicios-del-hogar": { symbol: "cat-hogar", background: "bg-category-servicios-del-hogar" },
  belleza: { symbol: "cat-belleza", background: "bg-category-belleza" },
  salud: { symbol: "cat-salud", background: "bg-category-salud" },
  "abarrotes-y-comercio": {
    symbol: "cat-abarrotes",
    background: "bg-category-abarrotes-y-comercio",
  },
  talleres: { symbol: "cat-talleres", background: "bg-category-talleres" },
  "clubes-y-escuelas-deportivas": {
    symbol: "cat-deportes",
    background: "bg-category-clubes-y-escuelas-deportivas",
  },
  otro: { symbol: "cat-otro", background: "bg-category-otro" },
};

/** The look of a category, "Otro"'s for an unknown slug. */
export function categoryLook(slug: string | null | undefined): CategoryLook {
  return (slug ? CATEGORY_LOOKS[slug] : undefined) ?? (CATEGORY_LOOKS["otro"] as CategoryLook);
}

/** The classes every stroked icon of the sprite needs to be drawn. */
export const STROKE_ICON =
  "shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]";
