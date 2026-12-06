import type { ReactNode } from "react";
import { usePermission } from "./AccessContext";
import type { Permission } from "./registry";

export function Can({
  permission,
  fallback = null,
  children,
}: {
  permission: Permission;
  fallback?: ReactNode;
  children: ReactNode;
}) {
  return <>{usePermission(permission) ? children : fallback}</>;
}
