// Permissions say whether an action is allowed; scope says over which records. Stubbed: every user sees everything.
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
