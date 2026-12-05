import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Role, User } from "../../access";
import { useCreateUser, useUpdateUser } from "../../api/access";
import { Button, Checkbox, Dialog, TextField } from "../../ui";
import { reasonFor } from "./errors";
import s from "./access.module.css";

/** Adds a user, or edits the name and roles of one. The email is fixed once set. */
export function UserDialog({ user, roles, onClose, onDone }: { user?: User; roles: Role[]; onClose: () => void; onDone: (name: string) => void }) {
  const { t } = useTranslation();
  const create = useCreateUser();
  const update = useUpdateUser();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [roleIds, setRoleIds] = useState<string[]>(user?.roleIds ?? []);

  const valid = name.trim() !== "" && (user ? true : email.includes("@")) && roleIds.length > 0;
  const mutation = user ? update : create;
  const pending = mutation.isPending;

  const toggle = (id: string, on: boolean) => setRoleIds((held) => (on ? [...held, id] : held.filter((value) => value !== id)));

  const save = () => {
    if (!valid) return;
    const done = (saved: User) => {
      onDone(saved.name);
      onClose();
    };
    if (user) update.mutate({ id: user.id, name: name.trim(), roleIds }, { onSuccess: done });
    else create.mutate({ name: name.trim(), email: email.trim(), roleIds }, { onSuccess: done });
  };

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={user ? t("users.editTitle") : t("users.addTitle")}
      description={user ? t("users.editDesc") : t("users.addDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={!valid || pending}>
            {user ? t("users.editSave") : t("users.addSave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <TextField label={t("users.name")} name="user-name" value={name} onChange={setName} autoFocus />
        {user ? (
          <div className={s.field}>
            <span className={s.label}>{t("users.email")}</span>
            <p className={s.hint}>{user.email}</p>
          </div>
        ) : (
          <TextField label={t("users.email")} name="user-email" value={email} onChange={setEmail} placeholder="name@company.com" />
        )}
        <div className={s.field}>
          <span className={s.label}>{t("users.roles")}</span>
          <div className={s.checks} role="group" aria-label={t("users.roles")}>
            {roles.map((role) => (
              <Checkbox key={role.id} label={role.name} detail={role.description} checked={roleIds.includes(role.id)} onChange={(on) => toggle(role.id, on)} />
            ))}
          </div>
          <p className={s.hint}>{t("users.rolesHint")}</p>
        </div>
        {mutation.isError ? <p className={s.error}>{reasonFor(mutation.error, t)}</p> : null}
      </div>
    </Dialog>
  );
}
