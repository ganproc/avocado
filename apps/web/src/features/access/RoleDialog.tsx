import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Role } from "../../access";
import { useCreateRole } from "../../api/access";
import { Button, Dialog, Select, TextField } from "../../ui";
import { reasonFor } from "./errors";
import s from "./access.module.css";

/** A new custom role, empty or copied from an existing one. */
export function RoleDialog({ roles, onClose, onCreated }: { roles: Role[]; onClose: () => void; onCreated: (role: Role) => void }) {
  const { t } = useTranslation();
  const create = useCreateRole();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [from, setFrom] = useState("");

  const valid = name.trim() !== "";

  const save = () => {
    if (!valid) return;
    const source = roles.find((role) => role.id === from);
    create.mutate(
      { name: name.trim(), description: description.trim(), permissions: source ? source.permissions : [] },
      {
        onSuccess: (role) => {
          onCreated(role);
          onClose();
        },
      },
    );
  };

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={t("roles.newTitle")}
      description={t("roles.newDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={!valid || create.isPending}>
            {t("roles.newSave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <TextField label={t("roles.name")} name="new-role-name" value={name} onChange={setName} autoFocus />
        <TextField label={t("roles.description")} name="new-role-description" value={description} onChange={setDescription} />
        <div className={s.field}>
          <span className={s.label}>{t("roles.copyFrom")}</span>
          <Select
            label={t("roles.copyFrom")}
            value={from}
            onChange={setFrom}
            options={[{ value: "", label: t("roles.fromScratch") }, ...roles.map((role) => ({ value: role.id, label: role.name }))]}
          />
        </div>
        {create.isError ? <p className={s.error}>{reasonFor(create.error, t)}</p> : null}
      </div>
    </Dialog>
  );
}
