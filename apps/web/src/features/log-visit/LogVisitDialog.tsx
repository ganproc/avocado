import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLogVisit, useRoutes } from "../../api/queries";
import { clock } from "../../domain/format";
import { Button, Dialog, Select, TextField } from "../../ui";
import s from "./LogVisitDialog.module.css";

/**
 * A visit is logged against a planned stop, because that is what the board is
 * counting. Closing the stop moves the route's progress and the day's visits.
 */
export function LogVisitDialog({
  onClose,
  onLogged,
}: {
  onClose: () => void;
  onLogged: (outlet: string) => void;
}) {
  const { t } = useTranslation();
  const routes = useRoutes();
  const logVisit = useLogVisit();
  const [stopId, setStopId] = useState("");
  const [outcome, setOutcome] = useState<"order" | "no-order">("order");
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");

  const open = (routes.data ?? []).flatMap((route) =>
    route.stops
      .filter((stop) => stop.status !== "done")
      .map((stop) => ({
        value: stop.id,
        label: `${route.code} · ${clock(stop.at)} · ${stop.outlet}`,
      })),
  );

  const numeric = Number(value);
  const valid = stopId !== "" && (outcome === "no-order" || (Number.isFinite(numeric) && numeric > 0));
  const outlet = (routes.data ?? [])
    .flatMap((route) => route.stops)
    .find((stop) => stop.id === stopId)?.outlet;

  const save = () => {
    if (!valid) return;
    logVisit.mutate(
      { stopId, outcome, value: outcome === "order" ? numeric : undefined, note },
      {
        onSuccess: () => {
          onLogged(outlet ?? "");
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
      title={t("visit.title")}
      description={t("visit.description")}
      footer={
        open.length === 0 ? (
          <Button onClick={onClose}>{t("visit.close")}</Button>
        ) : (
          <>
            <Button onClick={onClose}>{t("visit.cancel")}</Button>
            <Button variant="primary" onClick={save} disabled={!valid || logVisit.isPending}>
              {t("visit.save")}
            </Button>
          </>
        )
      }
    >
      <div className={s.form}>
        {open.length === 0 ? <p className={s.done}>{t("visit.none")}</p> : null}
        <div className={s.field}>
          <span className={s.label}>{t("visit.stop")}</span>
          <Select
            label={t("visit.stop")}
            value={stopId}
            onChange={setStopId}
            options={open}
            placeholder={t("visit.stopPlaceholder")}
            searchable
            searchPlaceholder={t("visit.searchStops")}
          />
        </div>

        <div className={s.field}>
          <span className={s.label}>{t("visit.outcome")}</span>
          <Select
            label={t("visit.outcome")}
            value={outcome}
            onChange={(next) => setOutcome(next as "order" | "no-order")}
            options={[
              { value: "order", label: t("visit.tookOrder") },
              { value: "no-order", label: t("visit.noOrder") },
            ]}
          />
        </div>

        {outcome === "order" ? (
          <TextField
            label={t("visit.value")}
            name="visit-value"
            value={value}
            onChange={setValue}
            inputMode="decimal"
            suffix={t("common.egp")}
            hint={t("visit.valueHint")}
            required
          />
        ) : null}

        <TextField
          label={t("visit.note")}
          name="visit-note"
          value={note}
          onChange={setNote}
          placeholder={t("visit.notePlaceholder")}
        />

        {logVisit.isError ? <p className={s.error}>{t("visit.failed")}</p> : null}
      </div>
    </Dialog>
  );
}
