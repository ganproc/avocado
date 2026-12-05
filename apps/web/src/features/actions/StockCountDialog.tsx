import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStock, useStockCount } from "../../api/queries";
import { Button, Dialog, Select } from "../../ui";
import s from "./actions.module.css";

/** A count corrects the shelf, and it says why: a number with no reason is refused. */
export function StockCountDialog({ onClose, onCounted }: { onClose: () => void; onCounted: (adjusted: number) => void }) {
  const { t } = useTranslation();
  const stock = useStock();
  const send = useStockCount();
  const [counted, setCounted] = useState<Record<string, string>>({});
  const [reason, setReason] = useState("");

  const rows = stock.data ?? [];
  const entries = useMemo(
    () =>
      rows
        .map((row) => ({ row, value: counted[row.sku] ?? "" }))
        .filter((entry) => entry.value.trim() !== "")
        .map((entry) => ({ sku: entry.row.sku, counted: Number(entry.value) })),
    [rows, counted],
  );
  const bad = entries.some((entry) => !Number.isInteger(entry.counted) || entry.counted < 0);
  const valid = reason !== "" && entries.length > 0 && !bad;

  const save = () => {
    if (!valid) return;
    send.mutate(
      { reason, counts: entries.map(({ sku, counted: value }) => ({ sku, counted: value })) },
      {
        onSuccess: (result) => {
          onCounted(result.adjusted);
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
      title={t("inventory.countTitle")}
      description={t("inventory.countDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={!valid || send.isPending}>
            {t("inventory.countSave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <div className={s.counts}>
          <div className={s.countHead}>
            <span>{t("inventory.countSku")}</span>
            <span>{t("inventory.countOnHand")}</span>
            <span>{t("inventory.countCounted")}</span>
            <span>{t("inventory.countVariance")}</span>
          </div>
          {rows.map((row) => {
            const value = counted[row.sku] ?? "";
            const numeric = Number(value);
            const shows = value.trim() !== "" && Number.isFinite(numeric);
            const variance = shows ? numeric - row.onHand : null;
            return (
              <div key={row.sku} className={s.countRow}>
                <span className={s.countName}>{row.name}</span>
                <span className={s.mono}>{row.onHand}</span>
                <input
                  className={s.countInput}
                  inputMode="numeric"
                  aria-label={`${t("inventory.countCounted")} ${row.name}`}
                  value={value}
                  onChange={(event) => setCounted({ ...counted, [row.sku]: event.target.value })}
                />
                <span className={variance && variance !== 0 ? s.variance : s.mono}>
                  {variance === null ? "—" : variance > 0 ? `+${variance}` : variance}
                </span>
              </div>
            );
          })}
        </div>
        <div className={s.field}>
          <span className={s.label}>{t("inventory.countReason")}</span>
          <Select
            label={t("inventory.countReason")}
            value={reason}
            onChange={setReason}
            options={[
              { value: "breakage", label: t("inventory.reasons.breakage") },
              { value: "theft", label: t("inventory.reasons.theft") },
              { value: "mispick", label: t("inventory.reasons.mispick") },
              { value: "recount", label: t("inventory.reasons.recount") },
              { value: "other", label: t("inventory.reasons.other") },
            ]}
            placeholder={t("inventory.countReasonPlaceholder")}
          />
        </div>
        {bad ? <p className={s.error}>{t("inventory.countNegative")}</p> : null}
        {send.isError ? <p className={s.error}>{t("inventory.countFailed")}</p> : null}
      </div>
    </Dialog>
  );
}
