import type { Permission } from "./registry";
import type { Role, User } from "./types";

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
