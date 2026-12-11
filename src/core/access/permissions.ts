// The catalogue of what the admin panel lets a user do (ADR 0021). The code
// checks these keys; roles and who holds them live in the database. The
// migrations insert the same keys and descriptions into `permissions`, and
// test/worker/access.test.ts fails when the two lists differ. A new permission
// comes with the screen or action that checks it, and with its migration.
//
// Descriptions are shown in the panel, so they are in Spanish.
export const PERMISSIONS = {
  "businesses.review": "Revisar registros: ver la cola y el detalle, aprobar y rechazar",
  "businesses.edit": "Editar cualquier ficha, asignar giros y normalizar la colonia",
  "businesses.unpublish": "Despublicar fichas",
  "businesses.delete": "Borrar fichas de forma definitiva",
  "edits.review": "Aplicar o descartar los cambios que mandan los dueños",
  "reports.manage": "Atender los reportes de los vecinos",
  "links.manage": "Generar enlaces de gestión",
  "zones.manage": "Agregar, ocultar y renombrar colonias",
  "audit_log.view": "Ver la bitácora",
  "localities.manage": "Configurar ciudades: WhatsApp de contacto, umbral y activación",
  "users.manage": "Invitar, crear y desactivar usuarios del panel y asignarles roles",
  "roles.manage": "Crear y editar roles",
  "tasks.run": "Correr tareas programadas a mano",
} as const satisfies Record<string, string>;

export type Permission = keyof typeof PERMISSIONS;

/**
 * How the role form groups the permissions (admin-review, "'Equipo y
 * ajustes' groups the users, the roles and the tasks as tabs over their own
 * addresses (v2)"), in the order it shows them. Every permission belongs to
 * exactly one group; test/worker/access.test.ts fails when one has none.
 */
export const PERMISSION_GROUPS = [
  {
    title: "Registros y fichas",
    permissions: [
      "businesses.review",
      "businesses.edit",
      "edits.review",
      "reports.manage",
      "links.manage",
      "businesses.unpublish",
      "businesses.delete",
    ],
  },
  { title: "Colonias y ciudades", permissions: ["zones.manage", "localities.manage"] },
  {
    title: "Equipo y sistema",
    permissions: ["audit_log.view", "users.manage", "roles.manage", "tasks.run"],
  },
] as const satisfies readonly { title: string; permissions: readonly Permission[] }[];

/** The permissions that act only through a global assignment: "Solo global". */
export const GLOBAL_ONLY_PERMISSIONS: ReadonlySet<Permission> = new Set<Permission>([
  "localities.manage",
  "users.manage",
  "roles.manage",
  "tasks.run",
]);

/** The permissions whose action cannot be undone: "Irreversible". */
export const IRREVERSIBLE_PERMISSIONS: ReadonlySet<Permission> = new Set<Permission>([
  "businesses.delete",
]);
