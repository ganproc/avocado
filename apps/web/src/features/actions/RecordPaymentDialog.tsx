import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../../api/client";
import { useReceivables, useRecordPayment } from "../../api/queries";
import { money } from "../../domain/format";
import { Button, Dialog, Select, TextField } from "../../ui";
import s from "./actions.module.css";

/** Money in against a balance: the outlet's ledger and the day's cash both move. */
export function RecordPaymentDialog({ onClose, onPaid }: { onClose: () => void; onPaid: (outlet: string) => void }) {
  const { t } = useTranslation();
  const receivables = useReceivables();
  const pay = useRecordPayment();
  const [outlet, setOutlet] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");

  const accounts = (receivables.data ?? []).filter((row) => row.balance > 0);
  const account = accounts.find((row) => row.outlet === outlet);
  const value = Number(amount);
  const valid = Boolean(account) && Number.isFinite(value) && value > 0 && value <= (account?.balance ?? 0);

  const save = () => {
    if (!valid) return;
    pay.mutate(
      { outlet, amount: value, method, reference: reference.trim() },
      {
        onSuccess: () => {
          onPaid(outlet);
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
      title={t("collections.payTitle")}
      description={t("collections.payDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={!valid || pay.isPending}>
            {t("collections.paySave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <div className={s.field}>
          <span className={s.label}>{t("collections.payOutlet")}</span>
          <Select
            label={t("collections.payOutlet")}
            value={outlet}
            onChange={setOutlet}
            options={accounts.map((row) => ({ value: row.outlet, label: `${row.outlet} · ${money(row.balance)}` }))}
            placeholder={t("collections.payOutletPlaceholder")}
            searchable
            searchPlaceholder={t("collections.payOutletSearch")}
          />
        </div>
        <TextField
          label={t("collections.payAmount")}
          name="payment-amount"
          value={amount}
          onChange={setAmount}
          inputMode="decimal"
          suffix={t("common.egp")}
          hint={account ? t("collections.payAmountHint", { balance: money(account.balance) }) : undefined}
          error={account && Number.isFinite(value) && value > account.balance ? t("collections.payTooMuch") : undefined}
        />
        <div className={s.field}>
          <span className={s.label}>{t("collections.payMethod")}</span>
          <Select
            label={t("collections.payMethod")}
            value={method}
            onChange={setMethod}
            options={[
              { value: "cash", label: t("collections.payCash") },
              { value: "cheque", label: t("collections.payCheque") },
              { value: "transfer", label: t("collections.payTransfer") },
            ]}
          />
        </div>
        <TextField label={t("collections.payRef")} name="payment-reference" value={reference} onChange={setReference} placeholder={t("collections.payRefPlaceholder")} />
        {pay.isError ? (
          <p className={s.error}>
            {pay.error instanceof ApiError && pay.error.status === 404 ? t("collections.payNoAccount") : t("collections.payFailed")}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
