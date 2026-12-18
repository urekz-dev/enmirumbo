// The users/roles screens work without scripts and explain Access and scope.
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { beforeAll, describe, expect, it } from "vite-plus/test";
import UsersScreen from "../../src/components/admin/UsersScreen.astro";
import UserScreen from "../../src/components/admin/UserScreen.astro";
import RoleForm from "../../src/components/admin/RoleForm.astro";
import PanelHome from "../../src/components/admin/PanelHome.astro";
import PanelNavigation from "../../src/components/admin/PanelNavigation.astro";
import TeamSettings from "../../src/components/admin/TeamSettings.astro";
import { LAST_SUPER_ADMIN } from "../../src/core/access/manage.ts";
import { PERMISSIONS } from "../../src/core/access/permissions.ts";
import { collapseProblems } from "../responsive-rules.ts";
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});
const failure = { errors: {}, message: null };
const user = {
  id: crypto.randomUUID(),
  name: "Persona de prueba",
  email: "person@enmirumbo.test",
  active: true,
  createdAt: new Date(),
};
const role = {
  id: 1,
  key: "example",
  name: "Revisar",
  scope: "locality",
  description: null,
  system: false,
  allPermissions: false,
};
const baseUserProps = {
  user,
  roles: [role],
  assignments: [],
  localities: [
    {
      code: "70001",
      name: "Pueblo Uno",
      stateName: "Estado de prueba",
      active: true,
      timeZone: "America/Mexico_City",
    },
  ],
  failure,
  done: false,
  statusAction: "?activate",
  assignAction: "?assign",
  values: { role: "", locality: "" },
};
const noScript = (html: string) => {
  expect(html).not.toMatch(/<script|\sstyle=/);
  expect(
    [...html.matchAll(/class="([^"]*)"/g)].flatMap(([, value]) => collapseProblems(value ?? "")),
  ).toEqual([]);
};
describe("The users and roles screens (EMR-72)", () => {
  const roleChoices = [
    { value: "1", text: "Super admin" },
    { value: "2:70001", text: "Admin de ciudad · Pueblo Uno" },
  ];
  it("adds email, name and role in one step, explains the separate Access policy and displays active/inactive users", async () => {
    const html = await container.renderToString(UsersScreen, {
      props: {
        users: [user, { ...user, id: crypto.randomUUID(), active: false }],
        roles: roleChoices,
        action: "?create",
        failure,
        values: { email: "", name: "", role: "" },
        done: false,
      },
    });
    expect(html).toContain(
      "Además agrega su correo a la política de Access para que pueda entrar.",
    );
    expect(html).toContain("Quiénes entran al panel");
    expect(html).toContain("Agregar a alguien");
    expect(html).toContain('method="post" action="?create" novalidate');
    expect(html).toContain('name="email"');
    expect(html).toContain('name="name"');
    expect(html).toMatch(/<select id="role" name="role"/);
    expect(html).toMatch(/<option value selected>\s*Elige un rol\s*<\/option>/);
    expect(html).toMatch(/<option value="2:70001">\s*Admin de ciudad · Pueblo Uno\s*<\/option>/);
    expect(html).toMatch(/>\s*Activo\s*</);
    expect(html).toMatch(/>\s*Inactivo\s*</);
    // The initials are decorative.
    expect(html).toMatch(/aria-hidden="true"[^>]*>\s*PD\s*</);
    expect(html).toContain(`/admin/usuarios/${user.id}`);
    expect(html).toContain("Administrar");
    expect(html).not.toContain("Listo. Se guardó el cambio.");
    noScript(html);
    const done = await container.renderToString(UsersScreen, {
      props: {
        users: [user],
        roles: roleChoices,
        action: "?create",
        failure,
        values: { email: "", name: "", role: "" },
        done: true,
      },
    });
    expect(done).toContain("Listo. Se guardó el cambio.");
  });
  it("echoes invalid submissions safely with accessible errors next to the fields", async () => {
    const html = await container.renderToString(UsersScreen, {
      props: {
        users: [],
        roles: roleChoices,
        action: "?create",
        failure: {
          errors: {
            email: "Escribe un correo válido.",
            name: "Escribe un nombre.",
            role: "Elige un rol.",
          },
          message: null,
        },
        values: { email: '" onfocus="bad', name: "Intento", role: "no-es-un-rol" },
        done: false,
      },
    });
    expect(html).toContain('value="&quot; onfocus=&quot;bad"');
    expect(html).toContain('value="Intento"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="email-error"');
    expect(html).toContain('id="email-error"');
    expect(html).toContain("Escribe un correo válido.");
    expect(html).toContain('aria-describedby="role-error"');
    expect(html).toContain("Elige un rol.");
    expect(html).toMatch(/<option value selected>\s*Elige un rol\s*<\/option>/);
  });
  it("keeps the last-super-admin explanation visible and offers deactivation/reactivation", async () => {
    const html = await container.renderToString(UserScreen, {
      props: { ...baseUserProps, failure: { errors: {}, message: LAST_SUPER_ADMIN } },
    });
    expect(html).toContain(LAST_SUPER_ADMIN);
    expect(html).toContain("Desactivar usuario");
    expect(html).toContain("Sus roles se conservan");
    expect(html).not.toContain("hasta un minuto");
    const inactive = await container.renderToString(UserScreen, {
      props: { ...baseUserProps, user: { ...user, active: false }, done: true },
    });
    expect(inactive).toContain("Reactivar usuario");
    expect(inactive).toContain('role="status"');
    noScript(html);
  });
  it("shows assigned roles with their locality and removal address, and explains the new assignment's scope", async () => {
    const html = await container.renderToString(UserScreen, {
      props: {
        ...baseUserProps,
        assignments: [
          { id: 17, roleId: 1, name: "Revisar", scope: "locality", localityCode: "70001" },
        ],
        values: { role: "1", locality: "70001" },
        failure: {
          errors: {
            locality: "Elige un municipio del catálogo.",
            role: "Este usuario ya tiene ese rol en ese lugar.",
          },
          message: null,
        },
      },
    });
    expect(html).toContain(`/admin/usuarios/${user.id}/roles/17`);
    expect(html).toContain("Pueblo Uno");
    expect(html).toContain("Sin municipio (rol global)");
    expect(html).toContain("Para un rol global, déjalo sin municipio.");
    expect(html).toContain('value="70001" selected');
    expect(html).toContain('value="1" selected');
    expect(html).toContain('id="locality-error"');
    expect(html).toContain('aria-describedby="locality-help locality-error"');
    expect(html).toContain("ya tiene ese rol");
    noScript(html);
  });
  it("role creation/editing exposes the complete permission catalogue and scope, with server errors", async () => {
    const html = await container.renderToString(RoleForm, {
      props: {
        action: "?save",
        values: {
          name: "Revisar",
          description: "Ejemplo",
          scope: "locality",
          permissions: ["businesses.review"],
        },
        failure: {
          errors: { permissions: "Elige permisos del catálogo." },
          message: "Este rol ya está asignado.",
        },
        editing: true,
      },
    });
    for (const [key, description] of Object.entries(PERMISSIONS)) {
      expect(html).toContain(`value="${key}"`);
      expect(html).toContain(description);
    }
    expect(html).toContain('value="businesses.review" checked');
    expect(html).toContain("Guardar rol");
    expect(html).toContain("Nombre del rol");
    expect(html).toMatch(/Descripción\s*<span[^>]*>\s*\(opcional\)<\/span>/);
    expect(html).toContain("Este rol ya está asignado.");
    expect(html).toContain('id="permissions-error"');
    expect(html).not.toContain("Ya asignado, un rol no puede cambiar de alcance.");
    noScript(html);
  });
  it("the scope is two option cards, and the permissions come in three groups with their badges", async () => {
    const html = await container.renderToString(RoleForm, {
      props: {
        action: "?save",
        values: { name: "", description: "", scope: "global", permissions: [] },
        failure,
        assigned: true,
      },
    });
    expect(html).toContain("Crear rol");
    expect(html).toMatch(/<legend[^>]*>\s*Alcance\s*<\/legend>/);
    expect(html).toMatch(/type="radio"[^>]*name="scope" value="locality"/);
    expect(html).toMatch(/type="radio"[^>]*name="scope" value="global" checked/);
    for (const text of [
      "Por municipio",
      "Solo ve y cambia lo de su ciudad.",
      "Global",
      "Todas las ciudades y el equipo.",
      "Ya asignado, un rol no puede cambiar de alcance.",
    ])
      expect(html).toContain(text);
    const groups = [...html.matchAll(/<fieldset[\s\S]*?<\/fieldset>/g)].map(([group]) => group);
    const ofGroup = (title: string) => {
      const group = groups.find((item) => new RegExp(`<legend[^>]*>\\s*${title}\\s*<`).test(item));
      return [...(group ?? "").matchAll(/name="permissions" value="([^"]+)"/g)].map(
        ([, key]) => key,
      );
    };
    expect(ofGroup("Registros y fichas")).toEqual([
      "businesses.review",
      "businesses.edit",
      "edits.review",
      "reports.manage",
      "links.manage",
      "businesses.unpublish",
      "businesses.delete",
    ]);
    expect(ofGroup("Colonias y ciudades")).toEqual(["zones.manage", "localities.manage"]);
    expect(ofGroup("Equipo y sistema")).toEqual([
      "audit_log.view",
      "users.manage",
      "roles.manage",
      "tasks.run",
    ]);
    const rows = [...html.matchAll(/<label\b[\s\S]*?<\/label>/g)].map(([row]) => row);
    const rowOf = (key: string) => rows.find((row) => row.includes(`value="${key}"`)) ?? "";
    for (const key of ["localities.manage", "users.manage", "roles.manage", "tasks.run"])
      expect(rowOf(key), key).toContain("Solo global");
    expect(rowOf("businesses.delete")).toContain("Irreversible");
    expect(rowOf("businesses.delete")).toContain("Borrar fichas de forma definitiva");
    expect(rowOf("zones.manage")).not.toMatch(/Solo global|Irreversible/);
    expect(html.match(/Solo global/g)).toHaveLength(4);
    expect(html.match(/Irreversible/g)).toHaveLength(1);
    noScript(html);
  });
  it("the system role displays all permissions without an editable form", async () => {
    const html = await container.renderToString(RoleForm, {
      props: {
        action: "?save",
        values: { name: "Super admin", description: "", scope: "global", permissions: [] },
        failure,
        system: true,
      },
    });
    expect(html).toContain("El rol Super admin es del sistema y no se puede cambiar.");
    expect(html).toContain("incluidos los que se agreguen después");
    expect(html).not.toContain("<form");
    for (const description of Object.values(PERMISSIONS)) expect(html).toContain(description);
  });
  it("the panel home without a queue shows only permitted links, without client JavaScript", async () => {
    const html = await container.renderToString(PanelHome, {
      props: { links: [{ href: "/admin/colonias", text: "Colonias" }] },
    });
    expect(html).toContain("Panel de enmirumbo");
    expect(html).toContain('href="/admin/colonias"');
    expect(html).not.toContain("/admin/usuarios");
    expect(html).not.toContain("/admin/roles");
    expect(html).not.toContain("Registros por revisar");
    noScript(html);
  });
});

describe("Panel navigation", () => {
  const links = [
    { href: "/admin", text: "Cola de revisión" },
    { href: "/admin/negocios", text: "Todos los negocios" },
    { href: "/admin/bitacora", text: "Ver la bitácora" },
    { href: "/admin/colonias", text: "Colonias" },
    { href: "/admin/usuarios", text: "Usuarios" },
    { href: "/admin/roles", text: "Roles" },
    { href: "/admin/tareas", text: "Tareas" },
  ];
  const anchors = (html: string) =>
    [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes = "", inner = ""]) => ({
      href: /href="([^"]*)"/.exec(attributes)?.[1],
      current: /aria-current="page"/.test(attributes),
      classes: /class="([^"]*)"/.exec(attributes)?.[1] ?? "",
      text: inner
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    }));
  const at = (path: string) => new Request(`https://enmirumbo.test${path}`);

  it("names every section in its order, groups the team under one entry and ends with Salir", async () => {
    const html = await container.renderToString(PanelNavigation, {
      props: { links, pendingCount: 3 },
      request: at("/admin/usuarios/abc"),
    });
    expect(anchors(html).map(({ href, current, text }) => [href, current, text])).toEqual([
      ["/admin", false, "Por revisar 3 pendientes"],
      ["/admin/negocios", false, "Negocios"],
      ["/admin/colonias", false, "Colonias"],
      ["/admin/bitacora", false, "Bitácora"],
      ["/admin/usuarios", true, "Equipo y ajustes"],
      ["/cdn-cgi/access/logout", false, "Salir"],
    ]);
    for (const { classes } of anchors(html)) expect(classes).toMatch(/\bmin-h-11\b/);
    expect(html).toContain('aria-label="Secciones del panel"');
    noScript(html);
  });

  it("offers only the sections the user may open; the team entry leads to the first tab they may open", async () => {
    const html = await container.renderToString(PanelNavigation, {
      props: { links: [{ href: "/admin/roles", text: "Roles" }] },
      request: at("/admin/roles"),
    });
    expect(anchors(html).map(({ href, current, text }) => [href, current, text])).toEqual([
      ["/admin/roles", true, "Equipo y ajustes"],
      ["/cdn-cgi/access/logout", false, "Salir"],
    ]);
  });

  it("marks the section of each screen as current", async () => {
    const currentOf = async (path: string) =>
      anchors(
        await container.renderToString(PanelNavigation, { props: { links }, request: at(path) }),
      )
        .filter(({ current }) => current)
        .map(({ text }) => text);
    expect(await currentOf("/admin")).toEqual(["Por revisar"]);
    expect(await currentOf("/admin/ediciones/4")).toEqual(["Por revisar"]);
    expect(await currentOf("/admin/negocios")).toEqual(["Negocios"]);
    expect(await currentOf("/admin/registros/abc")).toEqual(["Negocios"]);
    expect(await currentOf("/admin/registros/abc/borrar")).toEqual(["Negocios"]);
    expect(await currentOf("/admin/borrado")).toEqual(["Negocios"]);
    expect(await currentOf("/admin/colonias")).toEqual(["Colonias"]);
    expect(await currentOf("/admin/bitacora")).toEqual(["Bitácora"]);
    expect(await currentOf("/admin/roles/7")).toEqual(["Equipo y ajustes"]);
    expect(await currentOf("/admin/tareas")).toEqual(["Equipo y ajustes"]);
  });

  it("shows the count only while something waits, singular or plural for screen readers", async () => {
    const textOf = async (pendingCount: number | undefined) =>
      anchors(
        await container.renderToString(PanelNavigation, {
          props: { links, pendingCount },
          request: at("/admin"),
        }),
      )[0]?.text;
    expect(await textOf(1)).toBe("Por revisar 1 pendiente");
    expect(await textOf(2)).toBe("Por revisar 2 pendientes");
    expect(await textOf(0)).toBe("Por revisar");
    expect(await textOf(undefined)).toBe("Por revisar");
  });

  it("below 600px the sections scroll in one row inside their own box; from 600px they wrap", async () => {
    const html = await container.renderToString(PanelNavigation, { props: { links } });
    const list = /<ul class="([^"]*)"/.exec(html)?.[1] ?? "";
    expect(list.split(" ")).toEqual(
      expect.arrayContaining(["flex", "overflow-auto", "min-[600px]:flex-wrap"]),
    );
    expect(collapseProblems(list)).toEqual([]);
  });
});

describe("The tabs of 'Equipo y ajustes'", () => {
  const at = (path: string) => new Request(`https://enmirumbo.test${path}`);
  const tabsOf = (html: string) =>
    [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes = "", inner = ""]) => [
      /href="([^"]*)"/.exec(attributes)?.[1],
      /aria-current="page"/.test(attributes),
      inner
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    ]);

  it("is the only h1, and offers only the tabs the user may open, the current one marked", async () => {
    const html = await container.renderToString(TeamSettings, {
      props: { links: [{ href: "/admin/usuarios", text: "Usuarios" }] },
      request: at("/admin/usuarios"),
    });
    expect(html.match(/<h1\b[^>]*>\s*Equipo y ajustes\s*<\/h1>/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Equipo y ajustes"');
    expect(tabsOf(html)).toEqual([["/admin/usuarios", true, "Usuarios"]]);
    expect(html).toMatch(/<a\b[^>]*class="[^"]*\bmin-h-12\b/);
    noScript(html);
  });

  it("marks the tab a screen is under", async () => {
    const html = await container.renderToString(TeamSettings, {
      props: {
        links: [
          { href: "/admin/usuarios", text: "Usuarios" },
          { href: "/admin/roles", text: "Roles" },
          { href: "/admin/tareas", text: "Tareas" },
        ],
      },
      request: at("/admin/usuarios/abc/roles/3"),
    });
    expect(tabsOf(html)).toEqual([
      ["/admin/usuarios", true, "Usuarios"],
      ["/admin/roles", false, "Roles y permisos"],
      ["/admin/tareas", false, "Tareas programadas"],
    ]);
  });
});
