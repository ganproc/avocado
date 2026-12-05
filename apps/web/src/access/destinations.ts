import type { Permission } from "./registry";

/** The places a person can land, in the order the rail lists them. */
export const DESTINATIONS: ReadonlyArray<{ to: string; permission: Permission }> = [
  { to: "/", permission: "dashboard:view" },
  { to: "/orders", permission: "orders:view" },
  { to: "/outlets", permission: "outlets:view" },
  { to: "/routes", permission: "routes:view" },
  { to: "/inventory", permission: "inventory:view" },
  { to: "/collections", permission: "collections:view" },
  { to: "/access/users", permission: "users:view" },
  { to: "/access/roles", permission: "roles:view" },
];
