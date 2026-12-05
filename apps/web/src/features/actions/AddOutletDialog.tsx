import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../../api/client";
import { useAddOutlet, useOutlets, useRoutes } from "../../api/queries";
import { Button, Dialog, Select, TextField } from "../../ui";
import s from "./actions.module.css";

const CHANNELS = ["Supermarket", "Mini market", "Grocery", "Kiosk", "Pharmacy", "Bakery", "Hypermarket"];

/** A new account on the book: name, where it sits, which route serves it. */
export function AddOutletDialog({ onClose, onAdded }: { onClose: () => void; onAdded: (name: string) => void }) {
  const { t } = useTranslation();
  const outlets = useOutlets();
  const routes = useRoutes();
  const add = useAddOutlet();
  const [name, setName] = useState("");
  const [channel, setChannel] = useState("Supermarket");
  const [area, setArea] = useState("");
  const [route, setRoute] = useState("");
  const [limit, setLimit] = useState("");

  const areas = [...new Set((outlets.data ?? []).map((row) => row.area))].sort();
  const limitValue = Number(limit);
  const valid = name.trim() !== "" && area !== "" && route !== "" && Number.isFinite(limitValue) && limitValue > 0;

  const save = () => {
    if (!valid) return;
    add.mutate(
      { name: name.trim(), channel, area, route, creditLimit: limitValue },
      {
        onSuccess: (outlet) => {
          onAdded(outlet.name);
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
      title={t("outlets.addTitle")}
      description={t("outlets.addDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={!valid || add.isPending}>
            {t("outlets.addSave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <TextField label={t("outlets.addName")} name="outlet-name" value={name} onChange={setName} placeholder={t("outlets.addNamePlaceholder")} autoFocus />
        <div className={s.field}>
          <span className={s.label}>{t("outlets.addChannel")}</span>
          <Select label={t("outlets.addChannel")} value={channel} onChange={setChannel} options={CHANNELS.map((value) => ({ value, label: value }))} />
        </div>
        <div className={s.field}>
          <span className={s.label}>{t("outlets.addArea")}</span>
          <Select label={t("outlets.addArea")} value={area} onChange={setArea} options={areas.map((value) => ({ value, label: value }))} placeholder={t("outlets.addAreaPlaceholder")} searchable searchPlaceholder={t("outlets.addAreaSearch")} />
        </div>
        <div className={s.field}>
          <span className={s.label}>{t("outlets.addRoute")}</span>
          <Select label={t("outlets.addRoute")} value={route} onChange={setRoute} options={(routes.data ?? []).map((row) => ({ value: row.code, label: `${row.code} · ${row.rep}` }))} placeholder={t("outlets.addRoutePlaceholder")} />
        </div>
        <TextField label={t("outlets.addLimit")} name="outlet-limit" value={limit} onChange={setLimit} inputMode="decimal" suffix={t("common.egp")} hint={t("outlets.addLimitHint")} />
        {add.isError ? (
          <p className={s.error}>
            {add.error instanceof ApiError && add.error.status === 409 ? t("outlets.addDuplicate") : t("outlets.addFailed")}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
