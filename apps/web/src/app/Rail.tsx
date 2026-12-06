import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";
import { useAccess } from "../access";
import { useDay, useReceivables, useRoutes, useStock } from "../api/queries";
import { moneyCompact } from "../domain/format";
import { routeStatus } from "../domain/status";
import type { RouteState } from "../domain/types";
import { HourStrip } from "../charts/HourStrip";
import { SkeletonLine, SegmentedToggle, cx } from "../ui";
import { IconBoard, IconCash, IconKey, IconOrders, IconOutlets, IconRoutes, IconStock, IconUsers } from "../ui/Icons";
import s from "./Rail.module.css";

const dotClass: Record<RouteState, string | undefined> = {
  "on-route": undefined,
  delayed: s.dotDelayed,
  loading: s.dotLoading,
  closed: s.dotClosed,
  planned: s.dotClosed,
};

const depots = [
  { value: "cairo-north", label: "Cairo North", routes: 7 },
  { value: "giza", label: "Giza", routes: 4 },
];

export function Rail({ className }: { className?: string }) {
  const { t } = useTranslation();
  const [depot, setDepot] = useState(depots[0].value);
  const day = useDay();
  const routes = useRoutes();
  const stock = useStock();
  const receivables = useReceivables();

  const shortSkus = stock.data?.filter((row) => row.state === "short").length ?? 0;
  const heldAccounts = receivables.data?.filter((row) => row.held).length ?? 0;
  const plannedVisits = routes.data?.reduce((total, route) => total + route.plannedVisits, 0) ?? 0;
  const doneVisits = routes.data?.reduce((total, route) => total + route.completedVisits, 0) ?? 0;

  const now = day.data
    ? Number(day.data.nowLabel.slice(0, 2)) + Number(day.data.nowLabel.slice(3, 5)) / 60
    : 14.53;
  const startHour = day.data?.dayStartHour ?? 7;
  const endHour = day.data?.dayEndHour ?? 19;

  const { can } = useAccess();
  const workspace = [
    { to: "/", perm: "dashboard:view" as const, label: t("nav.dashboard"), icon: <IconBoard />, count: null as string | null, end: true },
    { to: "/orders", perm: "orders:view" as const, label: t("nav.orders"), icon: <IconOrders />, count: day.data ? String(day.data.orders) : null, end: false },
    { to: "/outlets", perm: "outlets:view" as const, label: t("nav.outlets"), icon: <IconOutlets />, count: "312", end: false },
    { to: "/routes", perm: "routes:view" as const, label: t("nav.routes"), icon: <IconRoutes />, count: routes.data ? String(routes.data.length) : null, end: false },
    { to: "/inventory", perm: "inventory:view" as const, label: t("nav.inventory"), icon: <IconStock />, count: shortSkus ? `${shortSkus} ${t("status.stock.short")}` : null, end: false },
    {
      to: "/collections",
      perm: "collections:view" as const,
      label: t("nav.collections"),
      icon: <IconCash />,
      count: day.data ? moneyCompact(day.data.outstanding) : null,
      end: false,
    },
  ];
  const nav = workspace.filter((item) => can(item.perm));
  const admin = [
    { to: "/access/users", perm: "users:view" as const, label: t("nav.users"), icon: <IconUsers /> },
    { to: "/access/roles", perm: "roles:view" as const, label: t("nav.roles"), icon: <IconKey /> },
  ].filter((item) => can(item.perm));

  return (
    <aside className={cx(s.rail, className)} aria-label={t("rail.navigation")}>
      <div className={cx(s.block, s.blockDepots)}>
        <div className={s.label}>
          <span>{t("rail.depot")}</span>
        </div>
        <SegmentedToggle
          label={t("rail.depot")}
          value={depot}
          onChange={setDepot}
          options={depots.map((item) => ({
            value: item.value,
            label: item.label,
            meta: t("rail.routeCount", { count: item.routes }),
          }))}
        />
      </div>

      <nav className={s.block} aria-label={t("rail.workspace")}>
        <div className={s.label}>
          <span>{t("rail.workspace")}</span>
        </div>
        <ul className={s.routes}>
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className={s.route}>
                <span className={cx(s.rep, s.repWithIcon)}>
                  <span className={s.repIcon}>{item.icon}</span>
                  {item.label}
                </span>
                <span className={s.meta}>{item.count}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {admin.length > 0 ? (
        <nav className={s.block} aria-label={t("rail.access")}>
          <div className={s.label}>
            <span>{t("rail.access")}</span>
          </div>
          <ul className={s.routes}>
            {admin.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={s.route}>
                  <span className={cx(s.rep, s.repWithIcon)}>
                    <span className={s.repIcon}>{item.icon}</span>
                    {item.label}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {can("routes:view") ? (
      <div className={cx(s.block, s.blockGrow)}>
        <div className={s.label}>
          <span>{t("rail.routesToday")}</span>
          {can("collections:view") ? <span>{t("rail.onHold", { count: heldAccounts })}</span> : null}
        </div>
        <ul className={s.routes}>
          {routes.data?.map((route) => (
            <li key={route.id}>
              <NavLink to="/routes" className={s.route}>
                <span className={s.rep}>
                  <span className={cx(s.dot, dotClass[route.state])} aria-hidden="true" />
                  {route.rep}
                </span>
                <span className={s.meta}>{route.code}</span>
                <span className={s.strip}>
                  <HourStrip
                    stops={route.stops}
                    startHour={startHour}
                    endHour={endHour}
                    now={now}
                    compact
                    label={t("hourStrip.label", {
                      rep: route.rep,
                      code: route.code,
                      done: route.completedVisits,
                      planned: route.plannedVisits,
                      state: t(routeStatus[route.state].labelKey),
                    })}
                  />
                </span>
                <span className={s.foot}>
                  <span>{t("rail.visits", { done: route.completedVisits, planned: route.plannedVisits })}</span>
                  <span>{route.valueToday ? moneyCompact(route.valueToday) : "—"}</span>
                </span>
              </NavLink>
            </li>
          ))}
          {!routes.data ? (
            <li className={s.skeletonItem}>
              <SkeletonLine width="80%" />
            </li>
          ) : null}
        </ul>
      </div>
      ) : (
        <div className={s.blockGrow} />
      )}

      <div className={s.railFoot}>
        <span>
          {day.data ? t("rail.repsOut", { out: day.data.repsOut, total: day.data.repsTotal }) : can("dashboard:view") ? "…" : null}
        </span>
        <span>{routes.data ? t("rail.visits", { done: doneVisits, planned: plannedVisits }) : can("routes:view") ? "…" : null}</span>
      </div>
    </aside>
  );
}
