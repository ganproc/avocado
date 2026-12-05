import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useOutlets, usePlanRoute, useRoutes } from "../../api/queries";
import { Button, Dialog, Select } from "../../ui";
import s from "./actions.module.css";

const clock = (index: number) => {
  const minutes = 8 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
};

/**
 * A new route for outlets that are not on one today. It is added beside the
 * seven, never in place of them: nothing already planned moves.
 */
export function PlanRouteDialog({ onClose, onPlanned }: { onClose: () => void; onPlanned: (code: string, stops: number) => void }) {
  const { t } = useTranslation();
  const outlets = useOutlets();
  const routes = useRoutes();
  const plan = usePlanRoute();
  const [area, setArea] = useState("");

  const areas = [...new Set((outlets.data ?? []).map((row) => row.area))].sort();
  const onPlan = new Set((routes.data ?? []).flatMap((route) => route.stops.map((stop) => stop.outlet)));

  // Oldest visit first: the outlets that have waited longest come first.
  const proposal = useMemo(
    () =>
      (outlets.data ?? [])
        .filter((row) => row.area === area && !onPlan.has(row.name))
        .sort((a, b) => a.lastVisit.localeCompare(b.lastVisit) || a.name.localeCompare(b.name))
        .slice(0, 8),
    [outlets.data, area, onPlan],
  );

  const save = () => {
    if (!area || proposal.length === 0) return;
    plan.mutate(
      { area, outlets: proposal.map((row) => row.name) },
      {
        onSuccess: (route) => {
          onPlanned(route.code, route.stops.length);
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
      title={t("routes.planTitle")}
      description={t("routes.planDesc")}
      footer={
        <>
          <Button onClick={onClose}>{t("common.cancel")}</Button>
          <Button variant="primary" onClick={save} disabled={proposal.length === 0 || plan.isPending}>
            {t("routes.planSave")}
          </Button>
        </>
      }
    >
      <div className={s.form}>
        <div className={s.field}>
          <span className={s.label}>{t("routes.planArea")}</span>
          <Select
            label={t("routes.planArea")}
            value={area}
            onChange={setArea}
            options={areas.map((value) => ({ value, label: value }))}
            placeholder={t("routes.planAreaPlaceholder")}
            searchable
            searchPlaceholder={t("routes.planAreaSearch")}
          />
        </div>
        {area ? (
          proposal.length === 0 ? (
            <p className={s.hint}>{t("routes.planEmpty")}</p>
          ) : (
            <div className={s.summary}>
              <p className={s.counts}>{t("routes.planSeq", { count: proposal.length })}</p>
              <ol className={s.seq}>
                {proposal.map((row, index) => (
                  <li key={row.id}>
                    <span className={s.mono}>{clock(index)}</span> {row.name} · {row.channel}
                  </li>
                ))}
              </ol>
            </div>
          )
        ) : null}
        {plan.isError ? <p className={s.error}>{t("routes.planFailed")}</p> : null}
      </div>
    </Dialog>
  );
}
