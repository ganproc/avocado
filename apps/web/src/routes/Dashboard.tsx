import { Link } from "react-router-dom";
import { useDay, useExceptions, useOrders, useReceivables, useRoutes, useStock } from "../api/queries";
import type { AgingBucket, Order, Receivable, RouteRun, StockRow, StockState } from "../domain/types";
import { clock, money, moneyCompact, number, percent } from "../domain/format";
import { orderStatus, routeStatus } from "../domain/status";
import { ColumnChart } from "../charts/ColumnChart";
import { HourStrip } from "../charts/HourStrip";
import {
  Button,
  Delta,
  ErrorNote,
  MetricCell,
  MetricLedger,
  PageHeader,
  Panel,
  Pill,
  SkeletonBlock,
  SkeletonLine,
  SkeletonRows,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  cx,
} from "../ui";
import s from "./Dashboard.module.css";

const bucketMeta: Record<AgingBucket, { label: string; swatch: string }> = {
  current: { label: "Current", swatch: s.agingCurrent },
  d1_15: { label: "1–15 days", swatch: s.agingD1 },
  d16_30: { label: "16–30 days", swatch: s.agingD16 },
  d30_plus: { label: "Over 30 days", swatch: s.agingD30 },
};

const coverDaysTone: Record<StockState, string | undefined> = {
  healthy: undefined,
  watch: s.coverDaysWatch,
  short: s.coverDaysShort,
};

const coverFillTone: Record<StockState, string | undefined> = {
  healthy: undefined,
  watch: s.coverFillWatch,
  short: s.coverFillShort,
};

function growth(trend: number[]): number {
  if (trend.length < 2) return 0;
  const current = trend[trend.length - 1];
  const previous = trend[trend.length - 2];
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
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
      <PageHeader
        title="Saturday, 5 December"
        meta={
          <>
            <strong>Cairo North depot</strong> · Q4 cycle, day {day.data?.cycleDay ?? 5} of{" "}
            {day.data?.cycleLength ?? 26} · board live at {day.data?.nowLabel ?? "14:32"}
          </>
        }
        actions={
          <>
            <Button variant="quiet">Log a visit</Button>
            <Button>Export day sheet</Button>
            <Button variant="primary">New order</Button>
          </>
        }
      />

      <MetricLedger label="Today at a glance">
        <MetricCell
          label="Net sales today"
          note={day.data ? percent(day.data.netSales / day.data.netSalesTarget) + " of target" : ""}
          value={day.data ? number(day.data.netSales) : "—"}
          unit="EGP"
          foot={
            <>
              {day.data ? <Delta value={growth(day.data.salesTrend)} /> : null} vs same time yesterday
            </>
          }
          chart={
            day.data ? (
              <ColumnChart values={day.data.salesTrend} label="Net sales for the last seven working days" />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />

        <MetricCell
          label="Orders booked"
          note={day.data ? `avg ${money(Math.round(day.data.netSales / day.data.orders))}` : ""}
          value={day.data ? number(day.data.orders) : "—"}
          unit="orders"
          foot={
            <>
              {day.data ? <Delta value={growth(day.data.ordersTrend)} /> : null} vs same time yesterday
            </>
          }
          chart={
            day.data ? (
              <ColumnChart values={day.data.ordersTrend} label="Orders booked for the last seven working days" />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />

        <MetricCell
          label="Visits completed"
          note={day.data ? `${day.data.visitsDone} of ${day.data.visitsPlanned}` : ""}
          value={day.data ? percent(day.data.visitsDone / day.data.visitsPlanned) : "—"}
          unit="coverage"
          foot={<>{day.data ? `${day.data.repsOut} reps on route` : ""}</>}
          chart={
            day.data ? (
              <ColumnChart values={day.data.visitsTrend} label="Visits completed for the last seven working days" />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />

        <MetricCell
          label="Outstanding"
          note={day.data ? `${moneyCompact(day.data.overdue30)} over 30d` : ""}
          value={day.data ? moneyCompact(day.data.outstanding).replace("EGP ", "") : "—"}
          unit="EGP"
          foot={<>{day.data ? `${money(day.data.cashCollected)} collected` : ""}</>}
          chart={
            day.data ? (
              <ColumnChart values={day.data.outstandingTrend} label="Outstanding balance for the last seven days" />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />
      </MetricLedger>

      <div className={s.dash}>
        <div className={s.stack}>
          <Panel
            title="Field board"
            note={<span>{`${startHour}:00 – ${endHour}:00 · ${routes.data?.length ?? 7} routes`}</span>}
          >
            <div className={s.scale}>
              <span>Route and rep</span>
              <div className={s.hours}>
                {hours.map((hour) => (
                  <span key={hour}>{String(hour).padStart(2, "0")}:00</span>
                ))}
              </div>
              <span className={s.visits}>Visits</span>
            </div>
            {routes.data ? (
              routes.data.map((route) => (
                <FieldRow key={route.id} route={route} startHour={startHour} endHour={endHour} now={now} />
              ))
            ) : routes.isError ? (
              <ErrorNote onRetry={() => void routes.refetch()}>The day board could not be read.</ErrorNote>
            ) : (
              <SkeletonRows rows={7} />
            )}
          </Panel>

          <Panel title="Order book" note={orders.data ? `${orders.data.length} orders written today` : undefined}>
            {orders.data ? <OrderTable rows={orders.data} /> : <SkeletonRows rows={6} />}
          </Panel>
        </div>

        <div className={s.stack}>
          <Panel title="Needs a decision" note={exceptions.data ? `${exceptions.data.length} open` : undefined}>
            {exceptions.data ? (
              <ul className={s.queue}>
                {exceptions.data.map((item) => (
                  <li key={item.id} className={s.queueItem}>
                    <span
                      className={cx(s.mark, item.severity === "critical" ? s.markCritical : s.markWarning)}
                      aria-hidden="true"
                    />
                    <span className={s.queueTitle}>{item.title}</span>
                    <span className={s.queueTime}>{clock(item.at)}</span>
                    <span className={s.queueDetail}>
                      {item.detail} <span className={s.queueOwner}>· {item.owner}</span>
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
              <ul className={s.cover}>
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
            {receivables.data ? <Aging rows={receivables.data} /> : <SkeletonBlock height={104} />}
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
  const face = routeStatus[route.state];

  return (
    <div className={s.row}>
      <div className={s.who}>
        <div className={s.rep}>{route.rep}</div>
        <div className={s.sub}>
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
        className={s.strip}
        label={`${route.rep}, ${route.code}. ${route.completedVisits} of ${route.plannedVisits} visits done, ${route.missedVisits} missed.`}
      />
      <div className={s.count}>
        <div>
          {route.completedVisits}
          <span>/{route.plannedVisits}</span>
        </div>
        <div className={s.countSub}>
          <Pill tone={face.tone}>{face.label}</Pill>
        </div>
      </div>
    </div>
  );
}

function CoverRow({ row }: { row: StockRow }) {
  const width = Math.min(100, (row.coverDays / 21) * 100);
  return (
    <li className={s.coverRow}>
      <span className={s.coverName}>{row.name}</span>
      <span className={cx(s.coverDays, coverDaysTone[row.state])}>{row.coverDays.toFixed(1)} days</span>
      <span className={s.coverTrack}>
        <span className={cx(s.coverFill, coverFillTone[row.state])} style={{ width: `${width}%` }} />
        <span className={s.coverThreshold} style={{ left: `${(5 / 21) * 100}%` }} title="Five-day floor" />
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
    <div className={s.aging}>
      <div className={s.agingBar} role="img" aria-label="Receivables by age">
        {order.map((bucket) =>
          totals[bucket] ? (
            <span
              key={bucket}
              className={cx(s.agingSeg, bucketMeta[bucket].swatch)}
              style={{ width: `${(totals[bucket] / total) * 100}%` }}
              title={`${bucketMeta[bucket].label}: ${money(totals[bucket])}`}
            />
          ) : null,
        )}
      </div>
      <div className={s.agingLegend}>
        {order.map((bucket) => (
          <div key={bucket} className={s.agingLegendRow}>
            <span className={s.agingKey}>
              <span className={cx(s.agingSwatch, bucketMeta[bucket].swatch)} aria-hidden="true" />
              {bucketMeta[bucket].label}
            </span>
            <span className={s.agingAmount}>{moneyCompact(totals[bucket])}</span>
          </div>
        ))}
      </div>
      <div className={s.agingTotal}>
        <span>Open receivable</span>
        <strong>{money(total)}</strong>
      </div>
    </div>
  );
}

function OrderTable({ rows }: { rows: Order[] }) {
  return (
    <Table className={s.ordersTable}>
      <THead>
        <TR>
          <TH className={s.colTime}>Time</TH>
          <TH className={s.colOrder}>Order</TH>
          <TH className={s.colOutlet}>Outlet</TH>
          <TH className={s.colRep}>Rep</TH>
          <TH className={s.colRoute}>Route</TH>
          <TH align="end" className={s.colLines}>
            Lines
          </TH>
          <TH align="end" className={s.colValue}>
            Value
          </TH>
          <TH className={s.colStatus}>Status</TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((order) => {
          const face = orderStatus[order.status];
          return (
            <TR key={order.id}>
              <TD mono className={s.colTime}>
                {clock(order.placedAt)}
              </TD>
              <TD mono className={s.colOrder}>
                {order.id}
              </TD>
              <TD emphasis="strong" className={s.colOutlet}>
                {order.outlet}
              </TD>
              <TD className={s.colRep}>{order.rep}</TD>
              <TD emphasis="dim" className={s.colRoute}>
                {order.route}
              </TD>
              <TD align="end" mono className={s.colLines}>
                {order.lines}
              </TD>
              <TD align="end" mono emphasis="strong" className={s.colValue}>
                {money(order.value)}
              </TD>
              <TD className={s.colStatus}>
                <Pill tone={face.tone}>{face.label}</Pill>
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );
}
