import { NavLink } from "react-router-dom";
import { useDay, useReceivables, useRoutes, useStock } from "../api/queries";
import { moneyCompact } from "../domain/format";
import { HourStrip } from "../charts/HourStrip";
import { routeLabel } from "../ui/Pill";
import { IconBoard, IconCash, IconOrders, IconOutlets, IconRoutes, IconStock } from "../ui/Icons";

const depots = [
  { id: "cairo-north", name: "Cairo North", routes: 7 },
  { id: "giza", name: "Giza", routes: 4 },
];

export function Rail() {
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
    <aside className="rail shell__rail" aria-label="Depot navigation">
      <div className="rail__block rail__block--depots">
        <div className="rail__label">
          <span>Depot</span>
        </div>
        <div className="rail__depots">
          {depots.map((depot, index) => (
            <button key={depot.id} type="button" className="depot" aria-current={index === 0}>
              <span>{depot.name}</span>
              <span className="depot__count">{depot.routes} routes</span>
            </button>
          ))}
        </div>
      </div>

      <nav className="rail__block" aria-label="Sections">
        <div className="rail__label">
          <span>Workspace</span>
        </div>
        <ul className="rail__routes">
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className="rail-route">
                <span className="rail-route__rep" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "var(--pine-300)", display: "inline-flex" }}>{item.icon}</span>
                  {item.label}
                </span>
                <span className="rail-route__meta">{item.count}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="rail__block" style={{ flex: 1 }}>
        <div className="rail__label">
          <span>Routes today</span>
          <span>{heldAccounts} on hold</span>
        </div>
        <ul className="rail__routes">
          {routes.data?.map((route) => (
            <li key={route.id}>
              <NavLink to="/routes" className="rail-route">
                <span className="rail-route__rep">
                  <span className={`rail-route__dot rail-route__dot--${route.state}`} aria-hidden="true" />
                  {route.rep}
                </span>
                <span className="rail-route__meta">{route.code}</span>
                <span className="rail-route__strip">
                  <HourStrip
                    stops={route.stops}
                    startHour={startHour}
                    endHour={endHour}
                    now={now}
                    compact
                    label={`${route.rep}, ${route.code}: ${route.completedVisits} of ${route.plannedVisits} visits done, ${routeLabel(route.state).toLowerCase()}`}
                  />
                </span>
                <span className="rail-route__foot">
                  <span>
                    {route.completedVisits}/{route.plannedVisits} visits
                  </span>
                  <span>{route.valueToday ? moneyCompact(route.valueToday) : "—"}</span>
                </span>
              </NavLink>
            </li>
          ))}
          {!routes.data ? (
            <li style={{ padding: "4px 8px" }}>
              <span className="sk" style={{ width: "80%" }} />
            </li>
          ) : null}
        </ul>
      </div>

      <div className="rail__foot">
        <span>{day.data ? `${day.data.repsOut} of ${day.data.repsTotal} reps out` : "…"}</span>
        <span>{routes.data ? `${doneVisits}/${plannedVisits} visits` : "…"}</span>
      </div>
    </aside>
  );
}
