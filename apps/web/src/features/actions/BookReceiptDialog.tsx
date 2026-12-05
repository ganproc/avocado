import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../../api/client";
import { useBookReceipt, useStock } from "../../api/queries";
import { Button, Dialog, Select, TextField } from "../../ui";
import s from "./actions.module.css";

/** Stock arriving at the depot: the shelf count and the cover both move. */
export function BookReceiptDialog({ onClose, onBooked }: { onClose: () => void; onBooked: (name: string) => void }) {
  const { t } = useTranslation();
  const stock = useStock();
  const book = useBookReceipt();
  const [sku, setSku] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reference, setReference] = useState("");

  const rows = stock.data ?? [];
  const row = rows.find((entry) => entry.sku === sku);
  const units = Number(quantity);
  const valid = Boolean(row) && Number.isInteger(units) && units > 0;

  const save = () => {
    if (!valid) return;
    book.mutate(
      { sku, quantity: units, reference: reference.trim() },
      {
        onSuccess: () => {
          onBooked(row?.name ?? "");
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
      title={t("inventory.recTitle")}
      description={t("inventory.recDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={!valid || book.isPending}>
            {t("inventory.recSave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <div className={s.field}>
          <span className={s.label}>{t("inventory.recSku")}</span>
          <Select
            label={t("inventory.recSku")}
            value={sku}
            onChange={setSku}
            options={rows.map((entry) => ({ value: entry.sku, label: `${entry.name} · ${entry.onHand} on hand` }))}
            placeholder={t("inventory.recSkuPlaceholder")}
            searchable
            searchPlaceholder={t("inventory.recSkuSearch")}
          />
        </div>
        <TextField
          label={t("inventory.recQty")}
          name="receipt-quantity"
          value={quantity}
          onChange={setQuantity}
          inputMode="numeric"
          suffix={t("inventory.recUnits")}
          hint={row ? t("inventory.recQtyHint", { cover: row.coverDays.toFixed(1) }) : undefined}
        />
        <TextField label={t("inventory.recRef")} name="receipt-reference" value={reference} onChange={setReference} placeholder={t("inventory.recRefPlaceholder")} />
        {book.isError ? (
          <p className={s.error}>
            {book.error instanceof ApiError && book.error.status === 404 ? t("inventory.recUnknown") : t("inventory.recFailed")}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
