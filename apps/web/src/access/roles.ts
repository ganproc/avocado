import { PERMISSIONS, type Permission } from "./registry";
import type { Role } from "./types";

const views: Permission[] = ["dashboard:view", "orders:view", "outlets:view"];

export const SYSTEM_ROLES: Role[] = [
  {
    id: "admin",
    name: "Admin",
    description: "Everything, including access management.",
    permissions: [...PERMISSIONS],
    system: true,
  },
  {
    id: "supervisor",
    name: "Supervisor",
    description: "Runs the depot day: outlets, routes and stock.",
    permissions: [
      ...views,
      "routes:view",
      "inventory:view",
      "collections:view",
      "orders:create",
      "visits:record",
      "outlets:create",
      "outlets:import",
      "routes:plan",
      "routes:print",
      "stock:receive",
      "stock:count",
      "statements:issue",
    ],
    system: true,
  },
  {
    id: "rep",
    name: "Rep",
    description: "Works a route: orders and visits.",
    permissions: [...views, "routes:view", "inventory:view", "orders:create", "visits:record"],
    system: true,
  },
  {
    id: "finance",
    name: "Finance",
    description: "Receivables and cash.",
    permissions: [...views, "collections:view", "payments:record", "statements:issue"],
    system: true,
  },
];
