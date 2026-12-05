import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDay, useReceivables } from "../../api/queries";
import { money } from "../../domain/format";
import { Button, Dialog, Select } from "../../ui";
import s from "./actions.module.css";

const cell = (value: string | number) => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** A statement is a file, not a screen: one outlet's position, ready to send. */
export function StatementDialog({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const receivables = useReceivables();
  const day = useDay();
  const [outlet, setOutlet] = useState("");
  const rows = receivables.data ?? [];
  const account = rows.find((row) => row.outlet === outlet);

  const download = () => {
    if (!account) return;
    const date = day.data?.date ?? "2026-12-05";
    const lines: Array<Array<string | number>> = [
      [t("collections.stTitle"), account.outlet],
      [t("export.date"), date],
      ["Balance", account.balance],
      ["Bucket", account.bucket],
      ["Days overdue", account.daysOverdue],
      ["Credit limit", account.creditLimit],
      ["Held", account.held ? "yes" : "no"],
      [],
      ["Note", t("collections.stNote")],
    ];
    const csv = lines.map((line) => line.map(cell).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `avocado-statement-${account.outlet.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${date}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    onClose();
  };

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={t("collections.stTitle")}
      description={t("collections.stDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={download} disabled={!account}>
            {t("collections.stSave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <div className={s.field}>
          <span className={s.label}>{t("collections.stOutlet")}</span>
          <Select
            label={t("collections.stOutlet")}
            value={outlet}
            onChange={setOutlet}
            options={rows.map((row) => ({ value: row.outlet, label: `${row.outlet} · ${money(row.balance)}` }))}
            placeholder={t("collections.stOutletPlaceholder")}
            searchable
            searchPlaceholder={t("collections.payOutletSearch")}
          />
        </div>
        {account ? (
          <p className={s.hint}>
            {money(account.balance)} · {account.daysOverdue} days · {money(account.creditLimit)} limit
          </p>
        ) : null}
        <p className={s.hint}>{t("collections.stNote")}</p>
      </div>
    </Dialog>
  );
}
