import type { ReactNode } from "react";
import { usePermission } from "./AccessContext";
import { Forbidden } from "./Forbidden";
import type { Permission } from "./registry";

export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  return <>{usePermission(permission) ? children : <Forbidden />}</>;
}
