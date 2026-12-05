import { Link } from "react-router-dom";
import { useDay, useExceptions, useOrders, useReceivables, useRoutes, useStock } from "../api/queries";
import type { AgingBucket, Order, Receivable, RouteRun, StockRow } from "../domain/types";
import { clock, delta, money, moneyCompact, number, percent } from "../domain/format";
import { ColumnChart } from "../charts/ColumnChart";
import { HourStrip } from "../charts/HourStrip";
import { Panel } from "../ui/Panel";
import { Pill, routeLabel, routeTone } from "../ui/Pill";
import { SkeletonBlock, SkeletonRows } from "../ui/Skeleton";

const bucketMeta: Record<AgingBucket, { label: string; colour: string }> = {
  current: { label: "Current", colour: "var(--data-1)" },
  d1_15: { label: "1–15 days", colour: "var(--data-2)" },
  d16_30: { label: "16–30 days", colour: "var(--data-3)" },
  d30_plus: { label: "Over 30 days", colour: "var(--clay)" },
};

const orderStatus: Record<Order["status"], { tone: "ok" | "active" | "crit" | "muted"; label: string }> = {
  delivered: { tone: "ok", label: "Delivered" },
  confirmed: { tone: "active", label: "Confirmed" },
  held: { tone: "crit", label: "Held" },
  draft: { tone: "muted", label: "Draft" },
};

function growth(trend: number[]): number {
  if (trend.length < 2) return 0;
  const current = trend[trend.length - 1];
  const previous = trend[trend.length - 2];
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

function Delta({ value }: { value: number }) {
  const tone = value > 0.05 ? "up" : value < -0.05 ? "down" : "flat";
  return <span className={`delta delta--${tone}`}>{delta(value)}</span>;
}

export function Dashboard() {
  const day = useDay();
  const routes = useRoutes();
  const exceptions = useExceptions();
  const stock = useStock();
  const receivables = useReceivables();
  const orders = useOrders();

  const now = day.data
    ? Number(day.data.nowLabel.slice(0, 2)) + Number(day.data.nowLabel.slice(3, 5)) / 60
    : 14.53;
  const startHour = day.data?.dayStartHour ?? 7;
  const endHour = day.data?.dayEndHour ?? 19;
  const hours = [];
  for (let hour = startHour; hour <= endHour; hour += 2) hours.push(hour);

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Saturday, 5 December</h1>
          <p className="page-head__meta">
            <strong>Cairo North depot</strong> · Q4 cycle, day {day.data?.cycleDay ?? 5} of {day.data?.cycleLength ?? 26} ·
            board live at {day.data?.nowLabel ?? "14:32"}
          </p>
        </div>
        <div className="actions">
          <button type="button" className="btn btn--quiet">
            Log a visit
          </button>
          <button type="button" className="btn">
            Export day sheet
          </button>
          <button type="button" className="btn btn--primary">
            New order
          </button>
        </div>
      </div>

      <section className="ledger" aria-label="Today at a glance">
        <div className="ledger__cell">
          <div className="ledger__label">
            <span>Net sales today</span>
            <span>{day.data ? percent(day.data.netSales / day.data.netSalesTarget) + " of target" : ""}</span>
          </div>
          <div className="ledger__value">
            {day.data ? number(day.data.netSales) : "—"}
            <span className="ledger__unit">EGP</span>
          </div>
          <div className="ledger__foot">
            <span>
              {day.data ? <Delta value={growth(day.data.salesTrend)} /> : null} vs same time yesterday
            </span>
            {day.data ? (
              <ColumnChart values={day.data.salesTrend} label="Net sales for the last seven working days" />
            ) : (
              <span className="sk" style={{ width: 76, height: 30 }} />
            )}
          </div>
        </div>

        <div className="ledger__cell">
          <div className="ledger__label">
            <span>Orders booked</span>
            <span>{day.data ? `avg ${money(Math.round(day.data.netSales / day.data.orders))}` : ""}</span>
          </div>
          <div className="ledger__value">
            {day.data ? number(day.data.orders) : "—"}
            <span className="ledger__unit">orders</span>
          </div>
          <div className="ledger__foot">
            <span>
              {day.data ? <Delta value={growth(day.data.ordersTrend)} /> : null} vs same time yesterday
            </span>
            {day.data ? (
              <ColumnChart values={day.data.ordersTrend} label="Orders booked for the last seven working days" />
            ) : (
              <span className="sk" style={{ width: 76, height: 30 }} />
            )}
          </div>
        </div>

        <div className="ledger__cell">
          <div className="ledger__label">
            <span>Visits completed</span>
            <span>{day.data ? `${day.data.visitsDone} of ${day.data.visitsPlanned}` : ""}</span>
          </div>
          <div className="ledger__value">
            {day.data ? percent(day.data.visitsDone / day.data.visitsPlanned) : "—"}
            <span className="ledger__unit">coverage</span>
          </div>
          <div className="ledger__foot">
            <span>{day.data ? `${day.data.repsOut} reps on route` : ""}</span>
            {day.data ? (
              <ColumnChart values={day.data.visitsTrend} label="Visits completed for the last seven working days" />
            ) : (
              <span className="sk" style={{ width: 76, height: 30 }} />
            )}
          </div>
        </div>

        <div className="ledger__cell">
          <div className="ledger__label">
            <span>Outstanding</span>
            <span>{day.data ? `${moneyCompact(day.data.overdue30)} over 30d` : ""}</span>
          </div>
          <div className="ledger__value">
            {day.data ? moneyCompact(day.data.outstanding).replace("EGP ", "") : "—"}
            <span className="ledger__unit">EGP</span>
          </div>
          <div className="ledger__foot">
            <span>{day.data ? `${money(day.data.cashCollected)} collected` : ""}</span>
            {day.data ? (
              <ColumnChart values={day.data.outstandingTrend} label="Outstanding balance for the last seven days" />
            ) : (
              <span className="sk" style={{ width: 76, height: 30 }} />
            )}
          </div>
        </div>
      </section>

      <div className="dash" style={{ marginTop: 16 }}>
        <div className="dash__stack">
        <Panel
          title="Field board"
          note={<span>{`${startHour}:00 – ${endHour}:00 · ${routes.data?.length ?? 7} routes`}</span>}
        >
          <div className="board__scale">
            <span>Route and rep</span>
            <div className="board__hours">
              {hours.map((hour) => (
                <span key={hour}>{String(hour).padStart(2, "0")}:00</span>
              ))}
            </div>
            <span className="board__visits">Visits</span>
          </div>
          {routes.data ? (
            routes.data.map((route) => (
              <FieldRow key={route.id} route={route} startHour={startHour} endHour={endHour} now={now} />
            ))
          ) : routes.isError ? (
            <ErrorNote onRetry={() => void routes.refetch()} />
          ) : (
            <SkeletonRows rows={7} />
          )}
        </Panel>

        <Panel
          title="Order book"
          note={orders.data ? `${orders.data.length} orders written today` : undefined}
          bodyClassName="table-wrap"
        >
          {orders.data ? <OrderTable rows={orders.data} /> : <SkeletonRows rows={6} />}
        </Panel>
        </div>

        <div className="dash__stack">
          <Panel
            title="Needs a decision"
            note={exceptions.data ? `${exceptions.data.length} open` : undefined}
          >
            {exceptions.data ? (
              <ul className="queue">
                {exceptions.data.map((item) => (
                  <li key={item.id} className="queue__item">
                    <span className={`queue__mark queue__mark--${item.severity}`} aria-hidden="true" />
                    <span className="queue__title">{item.title}</span>
                    <span className="queue__time">{clock(item.at)}</span>
                    <span className="queue__detail">
                      {item.detail} <span className="queue__owner">· {item.owner}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <SkeletonRows rows={4} />
            )}
          </Panel>

          <Panel
            title="Stock cover"
            note={
              stock.data ? (
                <Link to="/inventory">{`${stock.data.filter((row) => row.state !== "healthy").length} need a look`}</Link>
              ) : undefined
            }
          >
            {stock.data ? (
              <ul className="cover">
                {[...stock.data]
                  .sort((a, b) => a.coverDays - b.coverDays)
                  .slice(0, 6)
                  .map((row) => (
                    <CoverRow key={row.sku} row={row} />
                  ))}
              </ul>
            ) : (
              <SkeletonRows rows={5} />
            )}
          </Panel>

          <Panel title="Collections" note={<Link to="/collections">Open ledger</Link>}>
            {receivables.data ? (
              <Aging rows={receivables.data} />
            ) : (
              <SkeletonBlock height={104} />
            )}
          </Panel>
        </div>
      </div>

    </>
  );
}

function FieldRow({
  route,
  startHour,
  endHour,
  now,
}: {
  route: RouteRun;
  startHour: number;
  endHour: number;
  now: number;
}) {
  return (
    <div className="board__row">
      <div className="board__who">
        <div className="board__rep">{route.rep}</div>
        <div className="board__sub">
          <span>{route.code}</span>
          <span>·</span>
          <span>{route.van}</span>
          <span>·</span>
          <span>{moneyCompact(route.valueToday)}</span>
        </div>
      </div>
      <HourStrip
        stops={route.stops}
        startHour={startHour}
        endHour={endHour}
        now={now}
        label={`${route.rep}, ${route.code}. ${route.completedVisits} of ${route.plannedVisits} visits done, ${route.missedVisits} missed.`}
      />
      <div className="board__count">
        <div>
          {route.completedVisits}
          <span>/{route.plannedVisits}</span>
        </div>
        <div style={{ marginTop: 3 }}>
          <Pill tone={routeTone(route.state)}>{routeLabel(route.state)}</Pill>
        </div>
      </div>
    </div>
  );
}

function CoverRow({ row }: { row: StockRow }) {
  const width = Math.min(100, (row.coverDays / 21) * 100);
  return (
    <li className="cover__row">
      <span className="cover__name">{row.name}</span>
      <span className={`cover__days cover__days--${row.state}`}>{row.coverDays.toFixed(1)} days</span>
      <span className="cover__track">
        <span className={`cover__fill cover__fill--${row.state}`} style={{ width: `${width}%` }} />
        <span className="cover__threshold" style={{ left: `${(5 / 21) * 100}%` }} title="Five-day floor" />
      </span>
    </li>
  );
}

function Aging({ rows }: { rows: Receivable[] }) {
  const totals = rows.reduce<Record<AgingBucket, number>>(
    (acc, row) => {
      acc[row.bucket] += row.balance;
      return acc;
    },
    { current: 0, d1_15: 0, d16_30: 0, d30_plus: 0 },
  );
  const total = Object.values(totals).reduce((sum, value) => sum + value, 0);
  const order: AgingBucket[] = ["current", "d1_15", "d16_30", "d30_plus"];

  return (
    <div className="aging">
      <div className="aging__bar" role="img" aria-label="Receivables by age">
        {order.map((bucket) =>
          totals[bucket] ? (
            <span
              key={bucket}
              className="aging__seg"
              style={{ width: `${(totals[bucket] / total) * 100}%`, background: bucketMeta[bucket].colour }}
              title={`${bucketMeta[bucket].label}: ${money(totals[bucket])}`}
            />
          ) : null,
        )}
      </div>
      <div className="aging__legend">
        {order.map((bucket) => (
          <div key={bucket} style={{ display: "contents" }}>
            <span className="aging__key">
              <span className="aging__swatch" style={{ background: bucketMeta[bucket].colour }} aria-hidden="true" />
              {bucketMeta[bucket].label}
            </span>
            <span className="aging__amount">{moneyCompact(totals[bucket])}</span>
          </div>
        ))}
      </div>
      <div className="aging__total">
        <span>Open receivable</span>
        <strong>{money(total)}</strong>
      </div>
    </div>
  );
}

function OrderTable({ rows }: { rows: Order[] }) {
  return (
    <table className="table">
      <thead>
        <tr>
          <th scope="col" className="col-time">
            Time
          </th>
          <th scope="col" className="col-order">
            Order
          </th>
          <th scope="col" className="col-outlet">
            Outlet
          </th>
          <th scope="col" className="col-rep">
            Rep
          </th>
          <th scope="col" className="col-route">
            Route
          </th>
          <th scope="col" className="num col-lines">
            Lines
          </th>
          <th scope="col" className="num col-value">
            Value
          </th>
          <th scope="col" className="col-status">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((order) => (
          <tr key={order.id}>
            <td className="table__mono col-time">{clock(order.placedAt)}</td>
            <td className="table__mono col-order">{order.id}</td>
            <td className="table__strong col-outlet">{order.outlet}</td>
            <td className="col-rep">{order.rep}</td>
            <td className="table__dim col-route">{order.route}</td>
            <td className="num table__mono col-lines">{order.lines}</td>
            <td className="num table__mono table__strong col-value">{money(order.value)}</td>
            <td className="col-status">
              <Pill tone={orderStatus[order.status].tone}>{orderStatus[order.status].label}</Pill>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ErrorNote({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="error-note">
      <span>The day board could not be read.</span>
      <button type="button" className="btn btn--sm" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
