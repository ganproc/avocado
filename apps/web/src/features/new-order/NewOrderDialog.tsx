import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useCreateOrder, useRoutes } from "../../api/queries";
import type { Order } from "../../domain/types";
import { Button, Dialog, Select, TextField } from "../../ui";
import s from "./NewOrderDialog.module.css";

export interface NewOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (order: Order) => void;
}

type Errors = Partial<Record<"outlet" | "rep" | "lines" | "value", string>>;

/** Writes one order into the book: the only place in the app that changes data. */
export function NewOrderDialog({ open, onOpenChange, onCreated }: NewOrderDialogProps) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const create = useCreateOrder();

  const [outlet, setOutlet] = useState("");
  const [rep, setRep] = useState("");
  const [lines, setLines] = useState("1");
  const [value, setValue] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setOutlet("");
    setRep("");
    setLines("1");
    setValue("");
    setErrors({});
    setSubmitError(null);
    create.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const outlets = useMemo(() => {
    const seen = new Map<string, string>();
    for (const route of routes.data ?? []) {
      for (const stop of route.stops) {
        if (!seen.has(stop.outlet)) seen.set(stop.outlet, stop.channel);
      }
    }
    return [...seen.keys()].sort((a, b) => a.localeCompare(b));
  }, [routes.data]);

  const reps = useMemo(() => {
    const seen = new Set((routes.data ?? []).map((route) => route.rep));
    return [...seen].sort((a, b) => a.localeCompare(b));
  }, [routes.data]);

  const placement = useMemo(() => {
    for (const route of routes.data ?? []) {
      const stop = route.stops.find((entry) => entry.outlet === outlet);
      if (stop) return { route: route.code, channel: stop.channel };
    }
    return null;
  }, [routes.data, outlet]);

  function validate(): boolean {
    const next: Errors = {};
    if (!outlet) next.outlet = t("newOrder.errors.outlet");
    if (!rep) next.rep = t("newOrder.errors.rep");
    const lineCount = Number(lines);
    if (!Number.isInteger(lineCount) || lineCount < 1) next.lines = t("newOrder.errors.lines");
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) next.value = t("newOrder.errors.value");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    if (!validate()) return;
    create.mutate(
      { outlet, rep, lines: Number(lines), value: Number(value) },
      {
        onSuccess: (order) => onCreated(order),
        onError: () => setSubmitError(t("newOrder.errorSubmit")),
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("newOrder.title")}
      description={t("newOrder.description")}
      footer={
        <>
          <Button variant="quiet" onClick={() => onOpenChange(false)}>
            {t("newOrder.cancel")}
          </Button>
          <Button
            variant="primary"
            type="submit"
            form="new-order-form"
            loading={create.isPending}
            data-agent-confirm={t("newOrder.confirmWrite")}
          >
            {create.isPending ? t("newOrder.submitting") : t("newOrder.submit")}
          </Button>
        </>
      }
    >
      <form id="new-order-form" className={s.form} onSubmit={handleSubmit} noValidate>
        <div className={s.pair}>
          <Select
            label={t("newOrder.outlet")}
            value={outlet}
            onChange={(next) => {
              setOutlet(next);
              setErrors((current) => ({ ...current, outlet: undefined }));
            }}
            searchable
            searchPlaceholder={t("newOrder.searchOutlet")}
            error={errors.outlet}
            options={[
              { value: "", label: t("newOrder.chooseOutlet") },
              ...outlets.map((name) => ({ value: name, label: name })),
            ]}
          />
          <Select
            label={t("newOrder.rep")}
            value={rep}
            onChange={(next) => {
              setRep(next);
              setErrors((current) => ({ ...current, rep: undefined }));
            }}
            error={errors.rep}
            options={[
              { value: "", label: t("newOrder.chooseRep") },
              ...reps.map((name) => ({ value: name, label: name })),
            ]}
          />
        </div>

        <div className={s.pair}>
          <TextField
            label={t("newOrder.lines")}
            name="lines"
            value={lines}
            onChange={(next) => {
              setLines(next);
              setErrors((current) => ({ ...current, lines: undefined }));
            }}
            inputMode="numeric"
            hint={t("newOrder.linesHint")}
            error={errors.lines}
          />
          <TextField
            label={t("newOrder.value")}
            name="value"
            value={value}
            onChange={(next) => {
              setValue(next);
              setErrors((current) => ({ ...current, value: undefined }));
            }}
            inputMode="decimal"
            suffix={t("common.egp")}
            error={errors.value}
          />
        </div>

        <p className={s.derived}>
          {placement
            ? t("newOrder.placement", { route: placement.route, channel: placement.channel })
            : t("newOrder.placementUnknown")}
        </p>

        {submitError ? (
          <p className={s.submitError} role="alert">
            {submitError}
          </p>
        ) : null}
      </form>
    </Dialog>
  );
}
