import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Can, PERMISSION_GROUPS, permissionKey, permissionsOf, useAccess } from "../../access";
import type { Permission, Role } from "../../access";
import { useDeleteRole, useRoles, useUpdateRole } from "../../api/access";
import type { RoleRow } from "../../api/access";
import { RoleDialog } from "../../features/access/RoleDialog";
import { reasonFor } from "../../features/access/errors";
import { isolate } from "../../domain/format";
import { Button, Checkbox, Dialog, ErrorNote, Notice, PageHeader, Panel, Pill, SkeletonRows, TextField } from "../../ui";
import s from "./Access.module.css";

function sameSet(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((value) => b.includes(value));
}

function RoleEditor({ role, onDeleted }: { role: RoleRow; onDeleted: (name: string) => void }) {
  const { t } = useTranslation();
  const { can } = useAccess();
  const update = useUpdateRole();
  const remove = useDeleteRole();
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description);
  const [permissions, setPermissions] = useState<Permission[]>(role.permissions);
  const [confirm, setConfirm] = useState(false);

  const editable = can("roles:manage") && !role.system;
  const dirty = name !== role.name || description !== role.description || !sameSet(permissions, role.permissions);
  const toggle = (permission: Permission, on: boolean) =>
    setPermissions((held) => (on ? [...held, permission] : held.filter((value) => value !== permission)));
  const problem = update.isError ? reasonFor(update.error, t) : remove.isError ? reasonFor(remove.error, t) : null;

  const discard = () => {
    setName(role.name);
    setDescription(role.description);
    setPermissions(role.permissions);
    update.reset();
  };

  return (
    <Panel
      padded
      title={role.name}
      note={role.system ? <Pill tone="info">{t("roles.system")}</Pill> : undefined}
      actions={
        editable ? (
          <>
            <Button size="sm" variant="quiet" onClick={() => setConfirm(true)}>
              {t("roles.delete")}
            </Button>
            <Button size="sm" onClick={discard} disabled={!dirty}>
              {t("roles.discard")}
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!dirty || name.trim() === "" || update.isPending}
              onClick={() => update.mutate({ id: role.id, name: name.trim(), description: description.trim(), permissions })}
            >
              {t("roles.save")}
            </Button>
          </>
        ) : undefined
      }
    >
      <div className={s.editor}>
        {editable ? (
          <div className={s.editorHead}>
            <TextField label={t("roles.name")} name="role-name" value={name} onChange={setName} />
            <TextField label={t("roles.description")} name="role-description" value={description} onChange={setDescription} />
          </div>
        ) : (
          <>
            <p className={s.note}>{role.description}</p>
            {role.system ? <p className={s.note}>{t("roles.systemNote")}</p> : null}
          </>
        )}
        {PERMISSION_GROUPS.map((group) => (
          <section key={group} className={s.group} aria-label={t(`access.groups.${group}`)}>
            <h3 className={s.groupTitle}>{t(`access.groups.${group}`)}</h3>
            <div className={s.perms}>
              {permissionsOf(group).map((permission) => (
                <Checkbox
                  key={permission}
                  label={t(`access.perm.${permissionKey(permission)}.label`)}
                  detail={t(`access.perm.${permissionKey(permission)}.description`)}
                  checked={(editable ? permissions : role.permissions).includes(permission)}
                  disabled={!editable}
                  onChange={(on) => toggle(permission, on)}
                />
              ))}
            </div>
          </section>
        ))}
        {problem ? <p className={s.error}>{problem}</p> : null}
      </div>
      {confirm ? (
        <Dialog
          open
          onOpenChange={(next) => {
            if (!next) setConfirm(false);
          }}
          title={t("roles.deleteTitle", { name: role.name })}
          description={role.members > 0 ? t("roles.deleteInUse", { count: role.members }) : t("roles.deleteBody")}
          footer={
            <>
              <Button onClick={() => setConfirm(false)}>{t("common.cancel")}</Button>
              <Button
                variant="primary"
                data-agent-confirm={t("roles.deleteAgent", { name: role.name })}
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(role.id, {
                    onSuccess: () => {
                      setConfirm(false);
                      onDeleted(role.name);
                    },
                    onError: () => setConfirm(false),
                  })
                }
              >
                {t("roles.deleteConfirm")}
              </Button>
            </>
          }
        >
          <p className={s.note}>{t("roles.deleteNote")}</p>
        </Dialog>
      ) : null}
    </Panel>
  );
}

export function Roles() {
  const { t } = useTranslation();
  const { can } = useAccess();
  const roles = useRoles(can("roles:view"));
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const rows = roles.data ?? [];
  const current = rows.find((role) => role.id === selected) ?? rows[0];

  return (
    <>
      <PageHeader
        title={t("roles.title")}
        meta={t("roles.meta")}
        actions={
          <Can permission="roles:manage">
            <Button variant="primary" onClick={() => setCreating(true)}>
              {t("roles.new")}
            </Button>
          </Can>
        }
      />
      {notice ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setNotice(null)}>
          {notice}
        </Notice>
      ) : null}
      {roles.isError ? (
        <ErrorNote onRetry={() => void roles.refetch()}>{t("roles.error")}</ErrorNote>
      ) : !roles.data ? (
        <SkeletonRows rows={6} />
      ) : (
        <div className={s.split}>
          <Panel title={t("roles.list")} note={t("roles.count", { count: rows.length })}>
            <ul className={s.roleList}>
              {rows.map((role) => (
                <li key={role.id}>
                  <Button variant="bare" className={s.roleItem} aria-current={current?.id === role.id} onClick={() => setSelected(role.id)}>
                    <span>{role.name}</span>
                    <span className={s.roleMeta}>
                      {role.system ? <Pill tone="info">{t("roles.system")}</Pill> : null}
                      <span>{t("roles.members", { count: role.members })}</span>
                    </span>
                  </Button>
                </li>
              ))}
            </ul>
          </Panel>
          {current ? (
            <RoleEditor
              key={current.id + current.permissions.join()}
              role={current}
              onDeleted={(name) => {
                setSelected(null);
                setNotice(t("roles.deleted", { name: isolate(name) }));
              }}
            />
          ) : null}
        </div>
      )}
      {creating ? (
        <RoleDialog
          roles={rows as Role[]}
          onClose={() => setCreating(false)}
          onCreated={(role) => {
            setSelected(role.id);
            setNotice(t("roles.created", { name: isolate(role.name) }));
          }}
        />
      ) : null}
    </>
  );
}
