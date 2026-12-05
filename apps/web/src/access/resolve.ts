import type { Permission } from "./registry";
import type { Role, User } from "./types";

/**
 * The effective permissions of a user: the union of every role they hold. A
 * disabled user holds none. Pure, so the same function serves the web app and
 * the mock API.
 */
export function resolvePermissions(user: Pick<User, "status" | "roleIds">, roles: readonly Role[]): Permission[] {
  if (user.status === "disabled") return [];
  const held = new Set(user.roleIds);
  const out = new Set<Permission>();
  for (const role of roles) {
    if (!held.has(role.id)) continue;
    for (const permission of role.permissions) out.add(permission);
  }
  return [...out];
}
