import { HttpResponse, delay, http } from "msw";
import { PERMISSIONS, isPermission, type Permission } from "../access/registry";
import { resolvePermissions } from "../access/resolve";
import { SYSTEM_ROLES } from "../access/roles";
import type { Me, Role, User } from "../access/types";

const latency = () => delay(120 + Math.round(Math.random() * 120));

// Access lives for the tab's lifetime, like the rest of the mock book.
let roles: Role[] = SYSTEM_ROLES.map((role) => ({ ...role, permissions: [...role.permissions] }));
let users: User[] = [
  { id: "u-hana", name: "Hana Fahmy", email: "hana.fahmy@avocado.example", status: "active", roleIds: ["admin"] },
  { id: "u-karim", name: "Karim Nabil", email: "karim.nabil@avocado.example", status: "active", roleIds: ["supervisor"] },
  { id: "u-mostafa", name: "Mostafa Kamel", email: "mostafa.kamel@avocado.example", status: "active", roleIds: ["rep"] },
  { id: "u-salma", name: "Salma Reda", email: "salma.reda@avocado.example", status: "active", roleIds: ["finance"] },
  { id: "u-youssef", name: "Youssef Adel", email: "youssef.adel@avocado.example", status: "active", roleIds: ["rep", "finance"] },
  { id: "u-dina", name: "Dina Hosny", email: "dina.hosny@avocado.example", status: "disabled", roleIds: ["supervisor"] },
];
let userSequence = 0;
let roleSequence = 0;

interface Actor {
  user: User;
  preview: boolean;
}

/** Who is asking. A role preview is a synthetic user holding exactly that role. */
function actorOf(request: Request): Actor | null {
  const id = request.headers.get("x-avocado-user");
  if (!id) return null;
  if (id.startsWith("role:")) {
    const role = roles.find((row) => row.id === id.slice(5));
    if (!role) return null;
    return {
      user: { id, name: role.name, email: "", status: "active", roleIds: [role.id] },
      preview: true,
    };
  }
  const user = users.find((row) => row.id === id);
  return user ? { user, preview: false } : null;
}

const refuse = (status: number, error: string, extra: Record<string, unknown> = {}) =>
  HttpResponse.json({ error, message: error, ...extra }, { status });

/**
 * The check every endpoint makes first. `null` lets the request through; a
 * response is the refusal to return: 401 without a known user, 403 for a
 * disabled one, 403 naming the permission when it is not held. Pass no
 * permission for shell data any known, active user may read.
 */
export function authorize(request: Request, permission?: Permission): Response | null {
  const actor = actorOf(request);
  if (!actor) return refuse(401, "unauthenticated");
  if (actor.user.status === "disabled") return refuse(403, "user-disabled");
  if (permission && !resolvePermissions(actor.user, roles).includes(permission)) {
    return refuse(403, "forbidden", { permission });
  }
  return null;
}

const admins = (candidates: readonly User[], pool: readonly Role[]) =>
  candidates.filter((user) => {
    const held = resolvePermissions(user, pool);
    return held.includes("users:manage") && held.includes("roles:manage");
  });

/** At least one active user must always be able to manage users and roles. */
const keepsAnAdmin = (nextUsers: readonly User[], nextRoles: readonly Role[]) => admins(nextUsers, nextRoles).length > 0;

const nameTaken = (list: readonly { name: string; id: string }[], name: string, except?: string) =>
  list.some((row) => row.id !== except && row.name.toLowerCase() === name.toLowerCase());

function validPermissions(value: unknown): Permission[] | null {
  if (!Array.isArray(value)) return null;
  if (!value.every(isPermission)) return null;
  return [...new Set(value)] as Permission[];
}

const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "role";

export const accessHandlers = [
  // Development only: the identities the header can switch to. It needs no
  // permission because it exists so someone can pick who to be.
  http.get("/api/dev/identities", async () => {
    await latency();
    return HttpResponse.json({ users, roles });
  }),

  http.get("/api/me", async ({ request }) => {
    await latency();
    const actor = actorOf(request);
    if (!actor) return refuse(401, "unauthenticated");
    const me: Me = {
      user: actor.user,
      roles: roles.filter((role) => actor.user.roleIds.includes(role.id)),
      permissions: resolvePermissions(actor.user, roles),
      preview: actor.preview,
    };
    // A disabled user is still identified, so the shell can say who is locked out.
    return HttpResponse.json(me);
  }),

  http.get("/api/permissions", async ({ request }) => {
    await latency();
    const denied = authorize(request, "roles:view");
    if (denied) return denied;
    return HttpResponse.json(PERMISSIONS);
  }),

  http.get("/api/roles", async ({ request }) => {
    await latency();
    const denied = authorize(request, "roles:view");
    if (denied) return denied;
    return HttpResponse.json(
      roles.map((role) => ({ ...role, members: users.filter((user) => user.roleIds.includes(role.id)).length })),
    );
  }),

  http.post("/api/roles", async ({ request }) => {
    await latency();
    const denied = authorize(request, "roles:manage");
    if (denied) return denied;
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const permissions = validPermissions(body.permissions ?? []);
    if (!name) return refuse(400, "name-required");
    if (!permissions) return refuse(400, "unknown-permission");
    if (nameTaken(roles, name)) return refuse(409, "name-taken");
    roleSequence += 1;
    const id = `${slug(name)}-${roleSequence}`;
    const role: Role = { id, name, description, permissions, system: false };
    roles = [...roles, role];
    return HttpResponse.json(role, { status: 201 });
  }),

  http.patch("/api/roles/:id", async ({ request, params }) => {
    await latency();
    const denied = authorize(request, "roles:manage");
    if (denied) return denied;
    const role = roles.find((row) => row.id === params.id);
    if (!role) return refuse(404, "role-not-found");
    if (role.system) return refuse(403, "system-role");
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : role.name;
    const description = typeof body.description === "string" ? body.description.trim() : role.description;
    const permissions = body.permissions === undefined ? role.permissions : validPermissions(body.permissions);
    if (!name) return refuse(400, "name-required");
    if (!permissions) return refuse(400, "unknown-permission");
    if (nameTaken(roles, name, role.id)) return refuse(409, "name-taken");
    const next = { ...role, name, description, permissions };
    const nextRoles = roles.map((row) => (row.id === role.id ? next : row));
    if (!keepsAnAdmin(users, nextRoles)) return refuse(409, "last-admin");
    roles = nextRoles;
    return HttpResponse.json(next);
  }),

  http.delete("/api/roles/:id", async ({ request, params }) => {
    await latency();
    const denied = authorize(request, "roles:manage");
    if (denied) return denied;
    const role = roles.find((row) => row.id === params.id);
    if (!role) return refuse(404, "role-not-found");
    if (role.system) return refuse(403, "system-role");
    const members = users.filter((user) => user.roleIds.includes(role.id)).length;
    if (members > 0) return refuse(409, "role-in-use", { members });
    roles = roles.filter((row) => row.id !== role.id);
    return HttpResponse.json({ id: role.id });
  }),

  http.get("/api/users", async ({ request }) => {
    await latency();
    const denied = authorize(request, "users:view");
    if (denied) return denied;
    return HttpResponse.json(users);
  }),

  http.post("/api/users", async ({ request }) => {
    await latency();
    const denied = authorize(request, "users:manage");
    if (denied) return denied;
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const roleIds = Array.isArray(body.roleIds) ? (body.roleIds as unknown[]).filter((v): v is string => typeof v === "string") : [];
    if (!name || !email.includes("@")) return refuse(400, "name-and-email-required");
    if (roleIds.length === 0) return refuse(400, "role-required");
    if (!roleIds.every((id) => roles.some((role) => role.id === id))) return refuse(400, "unknown-role");
    if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) return refuse(409, "email-taken");
    userSequence += 1;
    const user: User = { id: `u-new-${userSequence}`, name, email, status: "active", roleIds: [...new Set(roleIds)] };
    users = [...users, user];
    return HttpResponse.json(user, { status: 201 });
  }),

  http.patch("/api/users/:id", async ({ request, params }) => {
    await latency();
    const denied = authorize(request, "users:manage");
    if (denied) return denied;
    const target = users.find((row) => row.id === params.id);
    if (!target) return refuse(404, "user-not-found");
    const body = (await request.json()) as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : target.name;
    const status = body.status === "active" || body.status === "disabled" ? body.status : target.status;
    const roleIds = Array.isArray(body.roleIds)
      ? (body.roleIds as unknown[]).filter((v): v is string => typeof v === "string")
      : target.roleIds;
    if (!name) return refuse(400, "name-and-email-required");
    if (roleIds.length === 0) return refuse(400, "role-required");
    if (!roleIds.every((id) => roles.some((role) => role.id === id))) return refuse(400, "unknown-role");

    const next: User = { ...target, name, status, roleIds: [...new Set(roleIds)] };
    const nextUsers = users.map((row) => (row.id === target.id ? next : row));

    // Nobody locks themselves out, and the depot always keeps an administrator.
    const actor = actorOf(request);
    if (actor && !actor.preview && actor.user.id === target.id) {
      const before = admins([target], roles).length > 0;
      const after = admins([next], roles).length > 0;
      if (before && !after) return refuse(409, "self-lockout");
    }
    if (!keepsAnAdmin(nextUsers, roles)) return refuse(409, "last-admin");

    users = nextUsers;
    return HttpResponse.json(next);
  }),
];
