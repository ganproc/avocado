/**
 * Every permission the product knows, declared once. The `Permission` type is
 * derived from this list, so a string that is not here does not compile.
 */
export const PERMISSION_GROUPS = [
  "views",
  "orders",
  "visits",
  "outlets",
  "routes",
  "inventory",
  "collections",
  "administration",
] as const;

export type PermissionGroup = (typeof PERMISSION_GROUPS)[number];

export const REGISTRY = [
  { key: "dashboard:view", group: "views" },
  { key: "orders:view", group: "views" },
  { key: "outlets:view", group: "views" },
  { key: "routes:view", group: "views" },
  { key: "inventory:view", group: "views" },
  { key: "collections:view", group: "views" },
  { key: "orders:create", group: "orders" },
  { key: "visits:record", group: "visits" },
  { key: "outlets:create", group: "outlets" },
  { key: "outlets:import", group: "outlets" },
  { key: "routes:plan", group: "routes" },
  { key: "routes:print", group: "routes" },
  { key: "stock:receive", group: "inventory" },
  { key: "stock:count", group: "inventory" },
  { key: "payments:record", group: "collections" },
  { key: "statements:issue", group: "collections" },
  { key: "users:view", group: "administration" },
  { key: "users:manage", group: "administration" },
  { key: "roles:view", group: "administration" },
  { key: "roles:manage", group: "administration" },
] as const;

export type Permission = (typeof REGISTRY)[number]["key"];

export const PERMISSIONS: readonly Permission[] = REGISTRY.map((entry) => entry.key);

const known = new Set<string>(PERMISSIONS);

export function isPermission(value: unknown): value is Permission {
  return typeof value === "string" && known.has(value);
}

/** i18next reads ":" as a namespace separator, so labels are keyed with "_". */
export function permissionKey(permission: Permission): string {
  return permission.replace(":", "_");
}

export function permissionsOf(group: PermissionGroup): Permission[] {
  return REGISTRY.filter((entry) => entry.group === group).map((entry) => entry.key);
}
