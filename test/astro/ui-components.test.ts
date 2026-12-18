// The accessibility contract of the base components of the redesign
// (src/components/ui/), rendered with Astro's Container API: labels tied to
// their controls, errors named by the control and never shown by colour
// alone, filters that say whether they are on, the error summary, touch
// areas of at least 44px, buttons and links rendered as what they are, the
// logo's accessible name, and the responsive collapse guard on the HTML
// they render.
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { beforeAll, describe, expect, it } from "vite-plus/test";
import Badge from "../../src/components/ui/Badge.astro";
import Breadcrumbs from "../../src/components/ui/Breadcrumbs.astro";
import Button from "../../src/components/ui/Button.astro";
import CategoryIcon from "../../src/components/ui/CategoryIcon.astro";
import Checkbox from "../../src/components/ui/Checkbox.astro";
import DataList from "../../src/components/ui/DataList.astro";
import EmptyState from "../../src/components/ui/EmptyState.astro";
import FileDrop from "../../src/components/ui/FileDrop.astro";
import FilterChip from "../../src/components/ui/FilterChip.astro";
import FormBlock from "../../src/components/ui/FormBlock.astro";
import Icon from "../../src/components/ui/Icon.astro";
import Initials from "../../src/components/ui/Initials.astro";
import { initialsOf } from "../../src/components/ui/initials.ts";
import Logo from "../../src/components/ui/Logo.astro";
import Notice from "../../src/components/ui/Notice.astro";
import OptionCard from "../../src/components/ui/OptionCard.astro";
import SearchField from "../../src/components/ui/SearchField.astro";
import Steps from "../../src/components/ui/Steps.astro";
import Table from "../../src/components/ui/Table.astro";
import Tabs from "../../src/components/ui/Tabs.astro";
import TextField from "../../src/components/ui/TextField.astro";
import { collapseProblems } from "../responsive-rules.ts";

type Component = Parameters<AstroContainer["renderToString"]>[0];

let container: AstroContainer;

beforeAll(async () => {
  container = await AstroContainer.create();
});

function render(
  component: Component,
  props: Record<string, unknown> = {},
  slot?: string,
): Promise<string> {
  return container.renderToString(component, {
    props,
    ...(slot === undefined ? {} : { slots: { default: slot } }),
  });
}

/** The first opening tag of an element, as a string. */
function tag(html: string, name: string): string {
  return new RegExp(`<${name}\\b[^>]*>`).exec(html)?.[0] ?? "";
}

/** The value of an attribute in an opening tag. */
function attribute(openingTag: string, name: string): string | undefined {
  return new RegExp(`\\s${name}="([^"]*)"`).exec(openingTag)?.[1];
}

/** The text of a fragment, with its blanks collapsed. */
function text(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The element with this id, opening tag to its text. */
function byId(html: string, id: string): string {
  return new RegExp(`<(\\w+)[^>]*\\sid="${id}"[^>]*>[\\s\\S]*?</\\1>`).exec(html)?.[0] ?? "";
}

describe("TextField", () => {
  it("ties the label to its control, in the order label, control, help, error", async () => {
    const html = await render(TextField, {
      id: "postal-code",
      name: "postalCode",
      label: "Código postal",
      help: "Viene en tu recibo de luz o de agua.",
      error: "Escribe tu código postal",
    });
    const input = tag(html, "input");
    expect(attribute(tag(html, "label"), "for")).toBe("postal-code");
    expect(attribute(input, "id")).toBe("postal-code");
    const order = ["<label", "<input", 'id="postal-code-help"', 'id="postal-code-error"'].map(
      (marker) => html.indexOf(marker),
    );
    expect(order.every((position) => position >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("an error makes the control aria-invalid and named by aria-describedby, with border, icon and text", async () => {
    const html = await render(TextField, {
      id: "postal-code",
      name: "postalCode",
      label: "Código postal",
      help: "Viene en tu recibo de luz o de agua.",
      error: "Escribe tu código postal",
    });
    const input = tag(html, "input");
    expect(attribute(input, "aria-invalid")).toBe("true");
    expect(attribute(input, "aria-describedby")).toBe("postal-code-help postal-code-error");
    expect(input).toMatch(/border-2 border-error/);
    const error = byId(html, "postal-code-error");
    expect(text(error)).toBe("Escribe tu código postal");
    expect(error).toMatch(/<svg[^>]*aria-hidden="true"/);
  });

  it("without help or error the control is neither invalid nor described", async () => {
    const html = await render(TextField, { id: "name", name: "name", label: "Nombre" });
    const input = tag(html, "input");
    expect(attribute(input, "aria-invalid")).toBeUndefined();
    expect(attribute(input, "aria-describedby")).toBeUndefined();
    expect(input).toMatch(/min-h-13/);
  });

  it('writes "(opcional)" inside the label', async () => {
    const html = await render(TextField, {
      id: "offer",
      name: "offer",
      label: "¿Qué ofreces?",
      optional: true,
      kind: "textarea",
      value: "Tacos",
    });
    expect(text(/<label[\s\S]*?<\/label>/.exec(html)?.[0] ?? "")).toBe("¿Qué ofreces? (opcional)");
    expect(attribute(tag(html, "textarea"), "id")).toBe("offer");
    expect(html).toMatch(/<textarea[^>]*>Tacos<\/textarea>/);
  });

  it("the +52 prefix is part of what describes the phone number", async () => {
    const html = await render(TextField, {
      id: "whatsapp",
      name: "whatsapp",
      label: "Tu WhatsApp",
      type: "tel",
      prefix: "+52",
      help: "10 dígitos.",
    });
    expect(text(byId(html, "whatsapp-prefix"))).toBe("+52");
    expect(attribute(tag(html, "input"), "aria-describedby")).toBe("whatsapp-prefix whatsapp-help");
    expect(attribute(tag(html, "input"), "type")).toBe("tel");
  });

  it("a select gets its options and keeps the chosen one", async () => {
    const html = await render(TextField, {
      id: "zone",
      name: "zone",
      label: "¿En qué colonia estás?",
      kind: "select",
      value: "atempa",
      options: [
        { value: "", label: "Elige tu colonia" },
        { value: "atempa", label: "Atempa" },
      ],
    });
    expect(attribute(tag(html, "select"), "id")).toBe("zone");
    expect(html).toMatch(/<option value="atempa" selected>Atempa<\/option>/);
  });
});

describe("SearchField", () => {
  it("has a visible label tied to a search input", async () => {
    const html = await render(SearchField, {
      id: "q",
      name: "q",
      label: "Busca lo que necesitas",
      value: "tacos",
    });
    expect(attribute(tag(html, "label"), "for")).toBe("q");
    const input = tag(html, "input");
    expect(attribute(input, "type")).toBe("search");
    expect(attribute(input, "value")).toBe("tacos");
    expect(input).toMatch(/min-h-13/);
  });
});

describe("Checkbox and OptionCard", () => {
  it("the checkbox's whole row is its label, at least 44px tall", async () => {
    const html = await render(Checkbox, {
      name: "delivery",
      label: "Hago entregas o voy a domicilio",
      checked: true,
    });
    expect(html).toMatch(/^<label[^>]*min-h-11/);
    expect(html).toMatch(/<label[^>]*>\s*<input[^>]*type="checkbox"[^>]*checked/);
    expect(text(html)).toBe("Hago entregas o voy a domicilio");
  });

  it("the option card holds its radio, title and help inside the label", async () => {
    const html = await render(OptionCard, {
      name: "reason",
      value: "closed",
      title: "Ya cerró",
      help: "El negocio ya no existe o no atiende.",
    });
    expect(html).toMatch(/^<label[^>]*min-h-15/);
    expect(attribute(tag(html, "input"), "type")).toBe("radio");
    expect(text(html)).toBe("Ya cerró El negocio ya no existe o no atiende.");
  });

  it("a hidden control stays in the page, only visually hidden, and the card shows its focus", async () => {
    const html = await render(OptionCard, {
      name: "category",
      value: "servicios-del-hogar",
      title: "Servicios del hogar",
      category: "servicios-del-hogar",
      hideControl: true,
    });
    expect(tag(html, "input")).toMatch(/class="sr-only"/);
    expect(tag(html, "label")).toMatch(/has-focus-visible:outline-3/);
    expect(html).toMatch(/bg-category-servicios-del-hogar/);
  });
});

describe("FileDrop", () => {
  it("is a native file input inside its label, with its error described", async () => {
    const html = await render(FileDrop, {
      id: "photo",
      name: "photo",
      label: "Elige una foto",
      help: "JPG, PNG o WebP de hasta 5 MB.",
      accept: "image/jpeg,image/png,image/webp",
      error: "La foto pesa más de 5 MB",
    });
    expect(attribute(tag(html, "label"), "for")).toBe("photo");
    const input = tag(html, "input");
    expect(attribute(input, "type")).toBe("file");
    expect(attribute(input, "aria-invalid")).toBe("true");
    expect(attribute(input, "aria-describedby")).toBe("photo-error");
    expect(text(byId(html, "photo-error"))).toBe("La foto pesa más de 5 MB");
    expect(html).not.toMatch(/<script/);
  });
});

describe("FormBlock", () => {
  it("is a fieldset whose legend names the section; the number is decoration", async () => {
    const html = await render(FormBlock, { title: "Tu negocio", number: 1 }, "<p>Campos</p>");
    expect(html).toMatch(/^<fieldset/);
    const legend = /<legend[\s\S]*?<\/legend>/.exec(html)?.[0] ?? "";
    expect(legend).toMatch(/<span[^>]*aria-hidden="true"[^>]*>\s*1\s*<\/span>/);
    expect(text(legend.replace(/<span[^>]*aria-hidden="true"[\s\S]*?<\/span>/, ""))).toBe(
      "Tu negocio",
    );
  });
});

describe("Button", () => {
  it("without href it is a submit button, at least 44px tall", async () => {
    const html = await render(Button, {}, "Registrar mi negocio");
    const button = tag(html, "button");
    expect(button).not.toBe("");
    expect(html).not.toMatch(/<a\b/);
    expect(attribute(button, "type")).toBe("submit");
    expect(button).toMatch(/min-h-13/);
    expect(button).toMatch(/bg-brand/);
  });

  it("with href it is a link, never a button", async () => {
    const html = await render(
      Button,
      { href: "https://wa.me/527719990001", variant: "whatsapp", icon: "whatsapp" },
      "Escribir por WhatsApp",
    );
    const link = tag(html, "a");
    expect(attribute(link, "href")).toBe("https://wa.me/527719990001");
    expect(html).not.toMatch(/<button/);
    expect(link).toMatch(/bg-action/);
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(text(html)).toBe("Escribir por WhatsApp");
  });

  it.for(["primary", "whatsapp", "secondary", "danger", "delete", "yellow"] as const)(
    "%s is at least 44px tall in both sizes",
    async (variant) => {
      for (const size of ["md", "sm"] as const) {
        const html = await render(Button, { variant, size, type: "button" }, "Acción");
        expect(tag(html, "button"), `${variant} ${size}`).toMatch(/\bmin-h-1[123]\b/);
      }
    },
  );

  it("a disabled button is disabled by its attribute, and full width when asked", async () => {
    const html = await render(Button, { disabled: true, fullWidth: true }, "Enviar");
    const button = tag(html, "button");
    expect(button).toMatch(/\sdisabled\b/);
    expect(button).toMatch(/disabled:bg-line/);
    expect(button).toMatch(/\bw-full\b/);
  });
});

describe("FilterChip", () => {
  it("as a button it says whether it is on with aria-pressed", async () => {
    const on = tag(
      await render(FilterChip, { active: true, name: "zona", value: "" }, "Todas"),
      "button",
    );
    const off = tag(
      await render(FilterChip, { name: "zona", value: "atempa" }, "Atempa"),
      "button",
    );
    expect(attribute(on, "aria-pressed")).toBe("true");
    expect(attribute(off, "aria-pressed")).toBe("false");
    expect(on).toMatch(/min-h-11/);
  });

  it("as a link the chosen one is the current page, and the count follows the text", async () => {
    const html = await render(
      FilterChip,
      { href: "/hidalgo/tizayuca/negocios?estado=publicado", active: true, count: 12 },
      "Publicados",
    );
    const link = tag(html, "a");
    expect(attribute(link, "aria-current")).toBe("page");
    expect(attribute(link, "aria-pressed")).toBeUndefined();
    expect(text(html)).toBe("Publicados 12");
    const other = tag(await render(FilterChip, { href: "/x" }, "Otros"), "a");
    expect(attribute(other, "aria-current")).toBeUndefined();
  });
});

describe("Badge", () => {
  it.for([
    ["verified", "Negocio verificado", true],
    ["delivery", "A domicilio", true],
    ["trade", "Plomería", false],
    ["review", "En revisión", true],
    ["published", "Publicado", true],
    ["rejected", "Rechazado", true],
    ["overdue", "Más de 48 horas", true],
    ["count", "1", false],
  ] as const)("%s says it in text; its icon is decoration", async ([variant, label, icon]) => {
    const html = await render(Badge, { variant }, label);
    expect(text(html)).toBe(label);
    expect(/<svg[^>]*aria-hidden="true"/.test(html)).toBe(icon);
  });
});

describe("Notice", () => {
  it("the error summary is an alert, focusable, with a link to each field", async () => {
    const html = await render(Notice, {
      variant: "error",
      title: "Faltan 2 datos para registrar tu negocio",
      errors: [
        { field: "business-name", message: "El nombre de tu negocio" },
        { field: "whatsapp", message: "Tu WhatsApp" },
      ],
    });
    const root = tag(html, "div");
    expect(attribute(root, "role")).toBe("alert");
    expect(attribute(root, "tabindex")).toBe("-1");
    expect(attribute(root, "id")).toBe("error-summary");
    expect(root).toMatch(/\sautofocus\b/);
    const links = [...html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(
      ([, href, inner]) => [href, text(inner ?? "")],
    );
    expect(links).toEqual([
      ["#business-name", "El nombre de tu negocio"],
      ["#whatsapp", "Tu WhatsApp"],
    ]);
    expect(html).toMatch(/<ul/);
  });

  it.for([
    ["warning", undefined],
    ["success", "status"],
    ["draft", undefined],
  ] as const)("%s has role %s and is not focusable", async ([variant, role]) => {
    const html = await render(Notice, { variant, title: "Aviso", text: "Texto" });
    const root = tag(html, "div");
    expect(attribute(root, "role")).toBe(role);
    expect(attribute(root, "tabindex")).toBeUndefined();
    expect(root).not.toMatch(/autofocus/);
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
  });
});

describe("Navigation", () => {
  it("breadcrumbs are a named landmark whose last item is the current page", async () => {
    const html = await render(Breadcrumbs, {
      items: [{ label: "Inicio", href: "/hidalgo/tizayuca" }, { label: "Servicios del hogar" }],
    });
    expect(attribute(tag(html, "nav"), "aria-label")).toBe("Ruta");
    expect(html).toMatch(/<ol/);
    expect(attribute(tag(html, "a"), "href")).toBe("/hidalgo/tizayuca");
    expect(tag(html, "a")).toMatch(/min-h-11/);
    expect(html).toMatch(/<span aria-current="page">Servicios del hogar<\/span>/);
  });

  it("tabs are links; the one of the current page is aria-current, with no tablist", async () => {
    const html = await render(Tabs, {
      label: "Equipo y ajustes",
      items: [
        { label: "Usuarios", href: "/admin/usuarios", current: true },
        { label: "Roles y permisos", href: "/admin/roles" },
      ],
    });
    expect(attribute(tag(html, "nav"), "aria-label")).toBe("Equipo y ajustes");
    expect(html).not.toMatch(/role="tab/);
    const links = [...html.matchAll(/<a\b[^>]*>/g)].map(([open]) => open);
    expect(links.map((open) => attribute(open, "aria-current"))).toEqual(["page", undefined]);
    for (const open of links) expect(open).toMatch(/min-h-12/);
  });
});

describe("Surfaces", () => {
  it("the table box is a named, focusable region that scrolls inside itself", async () => {
    const html = await render(
      Table,
      { label: "Negocios por revisar" },
      '<table><thead><tr><th scope="col">Negocio</th></tr></thead><tbody><tr><td>Uno</td></tr></tbody></table>',
    );
    const box = tag(html, "div");
    expect(attribute(box, "role")).toBe("region");
    expect(attribute(box, "aria-label")).toBe("Negocios por revisar");
    expect(attribute(box, "tabindex")).toBe("0");
    expect(box).toMatch(/\boverflow-auto\b/);
  });

  it("the data list is a dl of terms and values", async () => {
    const html = await render(DataList, {
      items: [
        { term: "WhatsApp", value: "771 999 0111" },
        { term: "Código postal", value: "No capturado", state: "empty" },
      ],
    });
    expect(html).toMatch(/^<dl/);
    expect([...html.matchAll(/<dt[^>]*>([^<]*)<\/dt>/g)].map(([, term]) => term)).toEqual([
      "WhatsApp",
      "Código postal",
    ]);
    expect(html).toMatch(/<dd[^>]*italic[^>]*>\s*No capturado/);
  });

  it("the steps are an ordered list; the drawn numbers are decoration", async () => {
    const html = await render(Steps, {
      items: [
        { title: "Llenas este formulario", text: "Sin cuenta ni contraseña." },
        { title: "Te escribimos" },
      ],
    });
    expect(html).toMatch(/^<ol/);
    expect(html.match(/<li/g)).toHaveLength(2);
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2);
  });

  it("the empty state has a heading of the level asked", async () => {
    const html = await render(EmptyState, {
      title: "Todavía no hay movimientos",
      text: "Aquí aparecerá cada aprobación.",
      level: 2,
    });
    expect(html).toMatch(/<h2[^>]*>Todavía no hay movimientos<\/h2>/);
  });
});

describe("Brand and icons", () => {
  it("the logo's word reads enmirumbo, with mi highlighted", async () => {
    const html = await render(Logo, {});
    expect(html.replace(/<[^>]+>/g, "").trim()).toBe("enmirumbo");
    expect(html).toMatch(/<span class="text-brand">mi<\/span>/);
    expect(tag(html, "svg")).toMatch(/aria-hidden="true"/);
  });

  it("as a link the logo is named for where it leads", async () => {
    const html = await render(Logo, { href: "/hidalgo/tizayuca", variant: "dark" });
    const link = tag(html, "a");
    expect(attribute(link, "aria-label")).toBe("enmirumbo, ir al inicio");
    expect(link).toMatch(/min-h-11/);
    expect(html).toMatch(/<span class="text-yellow">mi<\/span>/);
  });

  it("the symbol alone is an image named enmirumbo", async () => {
    const html = await render(Logo, { variant: "symbol" });
    const root = tag(html, "span");
    expect(attribute(root, "role")).toBe("img");
    expect(attribute(root, "aria-label")).toBe("enmirumbo");
    expect(text(html)).toBe("");
  });

  it("icons come from the same-origin sprite and are decoration unless labelled", async () => {
    const decorative = await render(Icon, { name: "search" });
    expect(tag(decorative, "svg")).toMatch(/aria-hidden="true"/);
    const href = attribute(tag(decorative, "use"), "href") ?? "";
    // A same-origin path, never a data: URL (the build serves it under /_astro/).
    expect(href).toMatch(/^\/[^/][^#]*\.svg(?:\?[^#]*)?#buscar$/);
    const labelled = tag(await render(Icon, { name: "close", label: "Cerrar" }), "svg");
    expect(attribute(labelled, "role")).toBe("img");
    expect(attribute(labelled, "aria-label")).toBe("Cerrar");
    expect(labelled).not.toMatch(/aria-hidden/);
  });

  it("a category icon draws its symbol on its background; an unknown slug looks like Otro", async () => {
    const known = await render(CategoryIcon, { slug: "belleza" });
    expect(known).toMatch(/bg-category-belleza/);
    expect(known).toMatch(/#cat-belleza"/);
    const unknown = await render(CategoryIcon, { slug: "nueva" });
    expect(unknown).toMatch(/bg-category-otro/);
    expect(unknown).toMatch(/#cat-otro"/);
  });

  it("initials take the first letter of the first two words, on the category's background", async () => {
    expect(initialsOf("Plomería Los Fontaneros Ficticios")).toBe("PL");
    expect(initialsOf("  Ñoño  ")).toBe("Ñ");
    expect(initialsOf("123 ¡ética!")).toBe("");
    const html = await render(Initials, {
      name: "Cerrajería La Llave Inventada",
      category: "servicios-del-hogar",
    });
    expect(text(html)).toBe("CL");
    expect(tag(html, "span")).toMatch(/aria-hidden="true"/);
    expect(html).toMatch(/bg-category-servicios-del-hogar/);
  });
});

describe("Mobile-first design with no horizontal scroll", () => {
  it("no rendered component writes a class that blocks the collapse", async () => {
    const pages = await Promise.all([
      render(TextField, { id: "a", name: "a", label: "A", prefix: "+52", error: "Mal" }),
      render(Button, { fullWidth: true }, "Botón"),
      render(FilterChip, { count: 3 }, "Filtro"),
      render(Notice, { variant: "error", title: "E", errors: [{ field: "a", message: "A" }] }),
      render(Table, { label: "T" }, "<table></table>"),
      render(DataList, { items: [{ term: "T", value: "V" }] }),
      render(Tabs, { label: "T", items: [{ label: "U", href: "/u" }] }),
    ]);
    const problems = pages.flatMap((html) =>
      [...html.matchAll(/\bclass="([^"]*)"/g)].flatMap(([, list]) => collapseProblems(list ?? "")),
    );
    expect(problems).toEqual([]);
  });
});
