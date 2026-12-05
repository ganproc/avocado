import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Can, useAccess } from "../../access";
import { useRoles, useUpdateUser, useUsers } from "../../api/access";
import { UserDialog } from "../../features/access/UserDialog";
import { reasonFor } from "../../features/access/errors";
import { isolate } from "../../domain/format";
import { Button, DataTable, ErrorNote, Notice, PageHeader, Panel, Pill, SkeletonRows } from "../../ui";
import type { DataColumn } from "../../ui";
import type { User } from "../../access";
import s from "./Access.module.css";

export function Users() {
  const { t } = useTranslation();
  const { can, user: me } = useAccess();
  const users = useUsers(can("users:view"));
  const roles = useRoles(can("users:view"));
  const update = useUpdateUser();
  const [dialog, setDialog] = useState<{ user?: User } | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const roleName = (id: string) => roles.data?.find((role) => role.id === id)?.name ?? id;
  const manage = can("users:manage");

  const flip = (user: User) => {
    setProblem(null);
    update.mutate(
      { id: user.id, status: user.status === "active" ? "disabled" : "active" },
      { onError: (error) => setProblem(reasonFor(error, t)) },
    );
  };

  const columns: DataColumn<User>[] = [
    {
      key: "name",
      header: t("users.name"),
      cell: (row) => (
        <>
          <strong>{row.name}</strong>
          {row.id === me.id ? <span className={s.you}>{t("users.you")}</span> : null}
        </>
      ),
    },
    { key: "email", header: t("users.email"), cell: (row) => <span className={s.muted}>{row.email}</span> },
    {
      key: "roles",
      header: t("users.roles"),
      cell: (row) => (
        <span className={s.pills}>
          {row.roleIds.map((id) => (
            <Pill key={id} tone="muted">
              {roleName(id)}
            </Pill>
          ))}
        </span>
      ),
    },
    {
      key: "status",
      header: t("users.status"),
      cell: (row) => (
        <Pill tone={row.status === "active" ? "ok" : "crit"} dot>
          {t(`access.status.${row.status}`)}
        </Pill>
      ),
    },
  ];
  if (manage) {
    columns.push({
      key: "actions",
      header: t("users.actions"),
      align: "end",
      cell: (row) => (
        <span className={s.rowActions}>
          <Button size="sm" aria-label={t("users.editNamed", { name: row.name })} onClick={() => setDialog({ user: row })}>
            {t("users.edit")}
          </Button>
          <Button
            size="sm"
            variant="quiet"
            aria-label={t(row.status === "active" ? "users.disableNamed" : "users.enableNamed", { name: row.name })}
            data-agent-confirm={row.status === "active" ? t("users.disableAgent", { name: row.name }) : undefined}
            disabled={update.isPending}
            onClick={() => flip(row)}
          >
            {row.status === "active" ? t("users.disable") : t("users.enable")}
          </Button>
        </span>
      ),
    });
  }

  return (
    <>
      <PageHeader
        title={t("users.title")}
        meta={t("users.meta")}
        actions={
          <Can permission="users:manage">
            <Button variant="primary" onClick={() => setDialog({})}>
              {t("users.add")}
            </Button>
          </Can>
        }
      />
      {done ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setDone(null)}>
          {done}
        </Notice>
      ) : null}
      {problem ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setProblem(null)}>
          {problem}
        </Notice>
      ) : null}
      <Panel title={t("users.panel")} note={users.data ? t("users.count", { count: users.data.length }) : undefined}>
        {users.data ? (
          <DataTable columns={columns} rows={users.data} rowKey={(row) => row.id} />
        ) : users.isError ? (
          <ErrorNote onRetry={() => void users.refetch()}>{t("users.error")}</ErrorNote>
        ) : (
          <SkeletonRows rows={5} />
        )}
      </Panel>
      {dialog && roles.data ? (
        <UserDialog
          user={dialog.user}
          roles={roles.data}
          onClose={() => setDialog(null)}
          onDone={(name) => setDone(t(dialog.user ? "users.saved" : "users.added", { name: isolate(name) }))}
        />
      ) : null}
    </>
  );
}
