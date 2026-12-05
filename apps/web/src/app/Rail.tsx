import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useDay, useReceivables, useRoutes, useStock } from "../api/queries";
import type { RouteState } from "../domain/types";
import { moneyCompact } from "../domain/format";
import { routeStatus } from "../domain/status";
import { HourStrip } from "../charts/HourStrip";
import { SkeletonLine, SegmentedToggle, cx } from "../ui";
import { IconBoard, IconCash, IconOrders, IconOutlets, IconRoutes, IconStock } from "../ui/Icons";
import s from "./Rail.module.css";

const dotClass: Record<RouteState, string | undefined> = {
  "on-route": undefined,
  delayed: s.dotDelayed,
  loading: s.dotLoading,
  closed: s.dotClosed,
};

const depots = [
  { value: "cairo-north", label: "Cairo North", routes: 7 },
  { value: "giza", label: "Giza", routes: 4 },
];

export function Rail({ className }: { className?: string }) {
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

  const nav = [
    { to: "/", label: "Dashboard", icon: <IconBoard />, count: null as string | null, end: true },
    { to: "/orders", label: "Orders", icon: <IconOrders />, count: day.data ? String(day.data.orders) : null, end: false },
    { to: "/outlets", label: "Outlets", icon: <IconOutlets />, count: "312", end: false },
    { to: "/routes", label: "Routes", icon: <IconRoutes />, count: routes.data ? String(routes.data.length) : null, end: false },
    { to: "/inventory", label: "Inventory", icon: <IconStock />, count: shortSkus ? `${shortSkus} short` : null, end: false },
    {
      to: "/collections",
      label: "Collections",
      icon: <IconCash />,
      count: day.data ? moneyCompact(day.data.outstanding) : null,
      end: false,
    },
  ];

  return (
    <aside className={cx(s.rail, className)} aria-label="Depot navigation">
      <div className={cx(s.block, s.blockDepots)}>
        <div className={s.label}>
          <span>Depot</span>
        </div>
        <SegmentedToggle
          label="Depot"
          value={depot}
          onChange={setDepot}
          options={depots.map((item) => ({
            value: item.value,
            label: item.label,
            meta: `${item.routes} routes`,
          }))}
        />
      </div>

      <nav className={s.block} aria-label="Sections">
        <div className={s.label}>
          <span>Workspace</span>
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

      <div className={cx(s.block, s.blockGrow)}>
        <div className={s.label}>
          <span>Routes today</span>
          <span>{heldAccounts} on hold</span>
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
                    label={`${route.rep}, ${route.code}: ${route.completedVisits} of ${route.plannedVisits} visits done, ${routeStatus[route.state].label.toLowerCase()}`}
                  />
                </span>
                <span className={s.foot}>
                  <span>
                    {route.completedVisits}/{route.plannedVisits} visits
                  </span>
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

      <div className={s.railFoot}>
        <span>{day.data ? `${day.data.repsOut} of ${day.data.repsTotal} reps out` : "…"}</span>
        <span>{routes.data ? `${doneVisits}/${plannedVisits} visits` : "…"}</span>
      </div>
    </aside>
  );
}
