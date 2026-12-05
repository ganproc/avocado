import { Can } from "../access";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useSelectedDay } from "../app/DayContext";
import { useDay, useExceptions, useOrders, useReceivables, useRoutes, useStock } from "../api/queries";
import type { AgingBucket, Receivable, RouteRun, StockRow, StockState } from "../domain/types";
import { clock, isolate, keepWhole, longDate, money, moneyCompact, moneyNoBreak, number, percent } from "../domain/format";
import { routeStatus } from "../domain/status";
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
  cx,
} from "../ui";
import { useNewOrder } from "../features/new-order/NewOrderProvider";
import { Notice } from "../ui";
import { OrderBook } from "./OrderBook";
import s from "./Dashboard.module.css";
import { useDaySheet } from "../features/export/daySheet";
import { LogVisitDialog } from "../features/log-visit/LogVisitDialog";

const bucketSwatch: Record<AgingBucket, string> = {
  current: s.agingCurrent,
  d1_15: s.agingD1,
  d16_30: s.agingD16,
  d30_plus: s.agingD30,
};

const bucketKey: Record<AgingBucket, string> = {
  current: "dashboard.aging.current",
  d1_15: "dashboard.aging.d1_15",
  d16_30: "dashboard.aging.d16_30",
  d30_plus: "dashboard.aging.d30_plus",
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
  const { t } = useTranslation();
  const day = useDay();
  const routes = useRoutes();
  const exceptions = useExceptions();
  const stock = useStock();
  const receivables = useReceivables();
  const { exportSheet, ready: sheetReady } = useDaySheet();
  const { isToday } = useSelectedDay();
  const [logOpen, setLogOpen] = useState(false);
  const [logged, setLogged] = useState<string | null>(null);
  const orders = useOrders();
  const newOrder = useNewOrder();
  const fresh = newOrder.lastCreated;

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
        title={longDate(day.data?.date ?? "2026-12-05")}
        meta={
          <>
            <strong>{t("dashboard.depot")}</strong> ·{" "}
            {t("dashboard.cycleLine", {
              day: day.data?.cycleDay ?? 5,
              length: day.data?.cycleLength ?? 26,
            })}{" "}
            ·{" "}
            {day.data?.closed
              ? t("dashboard.boardClosed", { time: day.data.nowLabel })
              : t("dashboard.boardLive", { time: day.data?.nowLabel ?? "14:32" })}
          </>
        }
        actions={
          <>
            <Can permission="visits:record">
              <Button variant="quiet" onClick={() => setLogOpen(true)} disabled={!isToday}>
                {t("dashboard.actions.logVisit")}
              </Button>
            </Can>
            <Can permission="routes:print">
              <Button onClick={exportSheet} disabled={!sheetReady}>
                {t("dashboard.actions.exportDay")}
              </Button>
            </Can>
            <Can permission="orders:create">
              <Button variant="primary" onClick={newOrder.open}>
                {t("dashboard.actions.newOrder")}
              </Button>
            </Can>
          </>
        }
      />

      <MetricLedger label={t("dashboard.ledger.label")}>
        <MetricCell
          label={day.data?.closed ? t("dashboard.ledger.netSalesClosed") : t("dashboard.ledger.netSales")}
          note={
            day.data
              ? t("common.ofTarget", { value: percent(day.data.netSales / day.data.netSalesTarget) })
              : ""
          }
          value={day.data ? number(day.data.netSales) : "—"}
          unit={t("common.egp")}
          foot={
            <>
              {day.data ? <Delta value={growth(day.data.salesTrend)} /> : null} {t("common.vsYesterday")}
            </>
          }
          chart={
            day.data ? (
              <ColumnChart values={day.data.salesTrend} label={t("dashboard.ledger.netSales")} />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />

        <MetricCell
          label={t("dashboard.ledger.ordersBooked")}
          note={
            day.data
              ? t("common.avg", { value: money(Math.round(day.data.netSales / day.data.orders)) })
              : ""
          }
          value={day.data ? number(day.data.orders) : "—"}
          unit={t("common.ordersUnit")}
          foot={
            <>
              {day.data ? <Delta value={growth(day.data.ordersTrend)} /> : null} {t("common.vsYesterday")}
            </>
          }
          chart={
            day.data ? (
              <ColumnChart values={day.data.ordersTrend} label={t("dashboard.ledger.ordersBooked")} />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />

        <MetricCell
          label={t("dashboard.ledger.visitsCompleted")}
          note={
            day.data
              ? t("dashboard.ledger.visitsNote", { done: day.data.visitsDone, planned: day.data.visitsPlanned })
              : ""
          }
          value={day.data ? percent(day.data.visitsDone / day.data.visitsPlanned) : "—"}
          unit={t("common.coverage")}
          foot={<>{day.data ? t("dashboard.ledger.onRoute", { count: day.data.repsOut }) : ""}</>}
          chart={
            day.data ? (
              <ColumnChart values={day.data.visitsTrend} label={t("dashboard.ledger.visitsCompleted")} />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />

        <MetricCell
          label={t("dashboard.ledger.outstanding")}
          note={
            day.data
              ? t("dashboard.ledger.over30", { value: moneyCompact(day.data.overdue30) })
              : ""
          }
          value={day.data ? moneyCompact(day.data.outstanding).replace(`${t("common.egp")} `, "") : "—"}
          unit={t("common.egp")}
          foot={
            <>
              {day.data ? t("dashboard.ledger.collected", { value: money(day.data.cashCollected) }) : ""}
            </>
          }
          chart={
            day.data ? (
              <ColumnChart values={day.data.outstandingTrend} label={t("dashboard.ledger.outstanding")} />
            ) : (
              <SkeletonLine width={76} height={30} />
            )
          }
        />
      </MetricLedger>

      <div className={s.dash}>
        <div className={s.stack}>
<Can permission="routes:view">
          <Panel
            title={t("dashboard.panels.fieldBoard")}
            note={
              <span>
                {t("dashboard.panels.fieldBoardNote", {
                  start: startHour,
                  end: endHour,
                  count: routes.data?.length ?? 7,
                })}
              </span>
            }
          >
            {logged ? (
              <Notice align="panel" dismissLabel={t("newOrder.dismiss")} onDismiss={() => setLogged(null)}>
                {t("visit.logged", { outlet: isolate(keepWhole(logged)) })}
              </Notice>
            ) : null}
            <div className={s.scale}>
              <span>{t("dashboard.board.routeAndRep")}</span>
              <div className={s.hours}>
                {hours.map((hour) => (
                  <span key={hour}>{String(hour).padStart(2, "0")}:00</span>
                ))}
              </div>
              <span className={s.visits}>{t("dashboard.board.visits")}</span>
            </div>
            {routes.data ? (
              routes.data.map((route) => (
                <FieldRow key={route.id} route={route} startHour={startHour} endHour={endHour} now={now} />
              ))
            ) : routes.isError ? (
              <ErrorNote onRetry={() => void routes.refetch()}>{t("dashboard.error.dayBoard")}</ErrorNote>
            ) : (
              <SkeletonRows rows={7} />
            )}
          </Panel>
</Can>

<Can permission="orders:view">
          <Panel
            title={t("dashboard.panels.orderBook")}
            note={
              orders.data
                ? t("dashboard.panels.orderBookNote", {
                    count: orders.data.length,
                    total: day.data?.orders ?? orders.data.length,
                  })
                : undefined
            }
          >
            {fresh ? (
              <Notice align="panel" dismissLabel={t("newOrder.dismiss")} onDismiss={newOrder.dismiss}>
                {t("newOrder.created", {
                id: isolate(fresh.id),
                outlet: isolate(keepWhole(fresh.outlet)),
                value: isolate(moneyNoBreak(fresh.value)),
              })}
              </Notice>
            ) : null}
            {orders.data ? (
              <OrderBook
                rows={[...orders.data].sort((a, b) => b.placedAt.localeCompare(a.placedAt))}
                freshId={fresh?.id ?? null}
              />
            ) : (
              <SkeletonRows rows={6} />
            )}
          </Panel>
</Can>
        </div>

        <div className={s.stack}>
          <Panel
            title={t("dashboard.panels.needsDecision")}
            note={
              exceptions.data
                ? t("dashboard.panels.needsDecisionNote", { count: exceptions.data.length })
                : undefined
            }
          >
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

<Can permission="inventory:view">
          <Panel
            title={t("dashboard.panels.stockCover")}
            note={
              stock.data ? (
                <Link to="/inventory">
                  {t("dashboard.panels.stockCoverNote", {
                    count: stock.data.filter((row) => row.state !== "healthy").length,
                  })}
                </Link>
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
</Can>

<Can permission="collections:view">
          <Panel
            title={t("dashboard.panels.collections")}
            note={<Link to="/collections">{t("dashboard.panels.openLedger")}</Link>}
          >
            {receivables.data ? <Aging rows={receivables.data} /> : <SkeletonBlock height={104} />}
          </Panel>
</Can>
        </div>
      </div>
      {logOpen ? (
        <LogVisitDialog onClose={() => setLogOpen(false)} onLogged={(outlet) => setLogged(outlet)} />
      ) : null}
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
  const { t } = useTranslation();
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
        label={t("dashboard.board.stripLabel", {
          rep: route.rep,
          code: route.code,
          done: route.completedVisits,
          planned: route.plannedVisits,
          missed: route.missedVisits,
        })}
      />
      <div className={s.count}>
        <div>
          {route.completedVisits}
          <span>/{route.plannedVisits}</span>
        </div>
        <div className={s.countSub}>
          <Pill tone={face.tone}>{t(face.labelKey)}</Pill>
        </div>
      </div>
    </div>
  );
}

function CoverRow({ row }: { row: StockRow }) {
  const { t } = useTranslation();
  const width = Math.min(100, (row.coverDays / 21) * 100);
  return (
    <li className={s.coverRow}>
      <span className={s.coverName}>{row.name}</span>
      <span className={cx(s.coverDays, coverDaysTone[row.state])}>
        {t("common.days", { value: row.coverDays.toFixed(1) })}
      </span>
      <span className={s.coverTrack}>
        <span className={cx(s.coverFill, coverFillTone[row.state])} style={{ width: `${width}%` }} />
        <span
          className={s.coverThreshold}
          style={{ insetInlineStart: `${(5 / 21) * 100}%` }}
          title={t("dashboard.cover.fiveDayFloor")}
        />
      </span>
    </li>
  );
}

function Aging({ rows }: { rows: Receivable[] }) {
  const { t } = useTranslation();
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
      <div className={s.agingBar} role="img" aria-label={t("dashboard.aging.byAge")}>
        {order.map((bucket) =>
          totals[bucket] ? (
            <span
              key={bucket}
              className={cx(s.agingSeg, bucketSwatch[bucket])}
              style={{ width: `${(totals[bucket] / total) * 100}%` }}
              title={`${t(bucketKey[bucket])}: ${money(totals[bucket])}`}
            />
          ) : null,
        )}
      </div>
      <div className={s.agingLegend}>
        {order.map((bucket) => (
          <div key={bucket} className={s.agingLegendRow}>
            <span className={s.agingKey}>
              <span className={cx(s.agingSwatch, bucketSwatch[bucket])} aria-hidden="true" />
              {t(bucketKey[bucket])}
            </span>
            <span className={s.agingAmount}>{moneyCompact(totals[bucket])}</span>
          </div>
        ))}
      </div>
      <div className={s.agingTotal}>
        <span>{t("dashboard.aging.openReceivable")}</span>
        <strong>{money(total)}</strong>
      </div>
    </div>
  );
}

