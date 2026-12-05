/**
 * Permissions say whether an operation is allowed; scope says over which
 * records. The two are evaluated independently. Scope is a stub for now: every
 * user sees everything, and no screen filters by it yet.
 */
export type Scope =
  | { kind: "all" }
  | { kind: "depots"; depotIds: string[] }
  | { kind: "routes"; routeIds: string[] };

export type Resource = "outlets" | "orders" | "routes" | "inventory" | "collections";

const ALL: Scope = { kind: "all" };

export function useScope(resource: Resource): Scope {
  void resource;
  return ALL;
}
