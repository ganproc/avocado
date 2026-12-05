import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { meQuery } from "../api/access";
import { useActing } from "../api/acting";
import { ErrorNote, SkeletonBlock } from "../ui";
import type { Permission } from "./registry";
import type { Me, Role, User } from "./types";

export interface Access {
  user: User;
  roles: Role[];
  permissions: ReadonlySet<Permission>;
  /** True when acting as a role preview rather than as a person. */
  preview: boolean;
  can: (permission: Permission) => boolean;
  canAll: (...permissions: Permission[]) => boolean;
  canAny: (...permissions: Permission[]) => boolean;
}

const AccessContext = createContext<Access | null>(null);

function build(me: Me): Access {
  const permissions = new Set(me.permissions);
  return {
    user: me.user,
    roles: me.roles,
    permissions,
    preview: me.preview,
    can: (permission) => permissions.has(permission),
    canAll: (...list) => list.every((permission) => permissions.has(permission)),
    canAny: (...list) => list.some((permission) => permissions.has(permission)),
  };
}

/**
 * Who is acting and what they may do. The answer comes from `/api/me`, and it
 * is refetched whenever a role or user changes, so every mounted check follows
 * an edit without a reload.
 */
export function AccessProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const acting = useActing();
  const me = useQuery(meQuery(acting));
  // Keep the object stable while the answer is the same.
  const value = useMemo(() => (me.data ? build(me.data) : null), [me.data]);

  if (!value) {
    return (
      <div role="status" aria-label={t("access.loading")} style={{ padding: 24 }}>
        {me.isError ? (
          <ErrorNote onRetry={() => void me.refetch()}>{t("access.identityError")}</ErrorNote>
        ) : (
          <SkeletonBlock height={64} />
        )}
      </div>
    );
  }
  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}

export function useAccess(): Access {
  const value = useContext(AccessContext);
  if (!value) throw new Error("useAccess must be used inside AccessProvider");
  return value;
}

export function usePermission(permission: Permission): boolean {
  return useAccess().can(permission);
}
