// The panel entry for an active user, including roles without queue
// permissions, and the sections its header names (admin-review, "The panel
// home opens the sections a user may use (v2)" and "The panel header names
// the sections a user may open, with the count of what waits (v2)").
import { eq, and } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { users, roleAssignments } from "../db/schema/index.ts";
import { reportedBusinesses, reviewQueue } from "../review/queue.ts";
import { type PanelScope, panelScope, queueLocalities } from "../review/scope.ts";
import {
  AUDIT_LOG_PATH,
  auditLogPath,
  BUSINESSES_PATH,
  businessesPath,
  DELETED_PATH,
  QUEUE_PATH,
  queuePath,
  TASKS_PATH,
} from "../review/paths.ts";
import { manualTasksEnabled } from "../tasks/access.ts";
import { ZONES_PATH, zonesPath } from "../zones/paths.ts";
import { zonesLocalities } from "../zones/scope.ts";
import { can } from "./queries.ts";
import { rolesPath, usersPath } from "./paths.ts";
export interface PanelLink {
  href: string;
  text: string;
}
export async function panelHome(
  db: Db,
  email: string,
  environment = "",
): Promise<{ queue: boolean; links: PanelLink[] } | null> {
  const home = await homeOf(db, email, environment);
  return home === null ? null : { queue: home.queue, links: home.links };
}

/** `panelHome`, with the scope it read, so the header does not read it again. */
async function homeOf(
  db: Db,
  email: string,
  environment: string,
): Promise<{ queue: boolean; links: PanelLink[]; scope: PanelScope } | null> {
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .innerJoin(roleAssignments, eq(roleAssignments.userId, users.id))
    .where(and(eq(users.email, email.trim().toLowerCase()), eq(users.active, true)))
    .limit(1);
  if (!user) return null;
  const scope = await panelScope(db, email);
  const queue = queueLocalities(scope).length > 0;
  const links: PanelLink[] = [];
  if (queue) links.push({ href: queuePath(), text: "Cola de revisión" });
  if (scope.cards.length) links.push({ href: businessesPath(), text: "Todos los negocios" });
  if (scope.log.length) links.push({ href: auditLogPath(), text: "Ver la bitácora" });
  if ((await zonesLocalities(db, email)).length)
    links.push({ href: zonesPath(), text: "Colonias" });
  if (await can(db, email, "users.manage", null))
    links.push({ href: usersPath(), text: "Usuarios" });
  if (await can(db, email, "roles.manage", null)) links.push({ href: rolesPath(), text: "Roles" });
  if (manualTasksEnabled(environment) && (await can(db, email, "tasks.run", null)))
    links.push({ href: TASKS_PATH, text: "Tareas" });
  return { queue, links, scope };
}

/**
 * What waits for a user with `scope`: the rows the queue shows them in all of
 * its localities (cards in review, pending edits and businesses with
 * unattended reports), by the queue's own queries.
 */
export async function pendingCount(db: Db, scope: PanelScope, now = new Date()): Promise<number> {
  const [rows, reported] = await Promise.all([
    reviewQueue(db, scope, now),
    reportedBusinesses(db, scope.reports),
  ]);
  return rows.length + reported.length;
}

/** What the panel's header needs: the sections the user may open and what waits. */
export interface PanelHeader {
  links: PanelLink[];
  /** The rows the queue shows the user (all their localities); 0 without a queue. */
  pendingCount: number;
}

/**
 * The sections of the panel's header for `email`, and the count of what
 * waits: the rows of the queue that user sees, by the queue's own queries and
 * scope, read through the connection the caller passes (the fresh one).
 * Null for a user the panel does not admit.
 */
export async function panelHeader(
  db: Db,
  email: string,
  environment = "",
  now = new Date(),
): Promise<PanelHeader | null> {
  const home = await homeOf(db, email, environment);
  if (home === null) return null;
  return {
    links: home.links,
    pendingCount: home.queue ? await pendingCount(db, home.scope, now) : 0,
  };
}

/** One entry of the panel's navigation. */
export interface PanelSection {
  href: string;
  text: string;
  /** What waits, after "Por revisar" only; absent at zero. */
  count?: number | undefined;
  /** Whether the page shown belongs to this section (`aria-current="page"`). */
  current: boolean;
}

/** The screens of "Equipo y ajustes", in the order of its tabs. */
export const TEAM_PATHS: readonly string[] = [usersPath(), rolesPath(), TASKS_PATH];

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/**
 * The entries of the panel's navigation, in its order, from the sections the
 * user may open (`links`, `panelHome`'s): "Por revisar" (with what waits),
 * "Negocios", "Colonias", "Bitácora" and "Equipo y ajustes", which leads to
 * the first of its screens the user may open. "Salir" is the component's.
 * `path` is the address shown, which marks its section; a page whose address
 * does not say it (the detail of a card in review, reached from the queue)
 * passes `section`.
 */
export function panelSections(
  links: readonly PanelLink[],
  path: string,
  pendingCount = 0,
  section?: "queue" | "businesses",
): PanelSection[] {
  const here = path.replace(/\/+$/, "") || "/";
  const may = (base: string) => links.some((link) => (link.href.split("?")[0] ?? "") === base);
  const sections: PanelSection[] = [];
  if (may(QUEUE_PATH))
    sections.push({
      href: QUEUE_PATH,
      text: "Por revisar",
      count: pendingCount > 0 ? pendingCount : undefined,
      current:
        section === undefined
          ? here === QUEUE_PATH || under(here, "/admin/ediciones")
          : section === "queue",
    });
  if (may(BUSINESSES_PATH))
    sections.push({
      href: BUSINESSES_PATH,
      text: "Negocios",
      current:
        section === undefined
          ? under(here, BUSINESSES_PATH) || under(here, "/admin/registros") || here === DELETED_PATH
          : section === "businesses",
    });
  if (may(ZONES_PATH))
    sections.push({ href: ZONES_PATH, text: "Colonias", current: under(here, ZONES_PATH) });
  if (may(AUDIT_LOG_PATH))
    sections.push({
      href: AUDIT_LOG_PATH,
      text: "Bitácora",
      current: under(here, AUDIT_LOG_PATH),
    });
  const team = TEAM_PATHS.find(may);
  if (team !== undefined)
    sections.push({
      href: team,
      text: "Equipo y ajustes",
      current: TEAM_PATHS.some((base) => under(here, base)),
    });
  return sections;
}

/** The tabs of "Equipo y ajustes" the user may open, the current one marked. */
export function teamTabs(
  links: readonly PanelLink[],
  path: string,
): { label: string; href: string; current: boolean }[] {
  const here = path.replace(/\/+$/, "") || "/";
  const labels = ["Usuarios", "Roles y permisos", "Tareas programadas"];
  return TEAM_PATHS.flatMap((base, index) =>
    links.some((link) => link.href === base)
      ? [{ label: labels[index] ?? base, href: base, current: under(here, base) }]
      : [],
  );
}
