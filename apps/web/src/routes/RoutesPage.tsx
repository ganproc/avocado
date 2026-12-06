import { Can } from "../access";
import { useSelectedDay } from "../app/DayContext";
import { Notice } from "../ui";
import { PlanRouteDialog } from "../features/actions/PlanRouteDialog";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRoutes } from "../api/queries";
import { useDaySheet } from "../features/export/daySheet";
import { clock, isolate, money } from "../domain/format";
import { routeStatus, stopStatus } from "../domain/status";
import type { RouteRun, Stop } from "../domain/types";
import {
  Button,
  DataTable,
  EmptyState,
  ErrorNote,
  PageHeader,
  Panel,
  Pill,
  SearchField,
  Select,
  SkeletonRows,
  type DataColumn,
  type DataSort,
  pageOf,
  sortBy,
} from "../ui";
import s from "./RoutesPage.module.css";

const STOP_PAGE_SIZE = 25;

type MasterKey = "code" | "rep" | "van" | "state" | "stops" | "missed" | "value";

interface StopRow extends Stop {
  route: string;
  routeId: string;
}

const masterValue = (row: RouteRun, key: MasterKey): string | number => {
  switch (key) {
    case "stops":
      return row.completedVisits / Math.max(1, row.plannedVisits);
    case "missed":
      return row.missedVisits;
    case "value":
      return row.valueToday;
    default:
      return row[key];
  }
};


export function RoutesPage() {
  const { t } = useTranslation();
  const [planOpen, setPlanOpen] = useState(false);
  const [planned, setPlanned] = useState<{ code: string; stops: number } | null>(null);
  const { isToday } = useSelectedDay();
  const { exportSheet, ready: sheetReady } = useDaySheet();
  const routes = useRoutes();
  const [query, setQuery] = useState("");
  const [state, setState] = useState("all");
  const [routeId, setRouteId] = useState("all");
  const [stopPage, setStopPage] = useState(0);
  const [sort, setSort] = useState<DataSort>({ key: "code", dir: "asc" });

  const rows = routes.data ?? [];

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (state !== "all" && row.state !== state) return false;
      if (!needle) return true;
      return (
        row.code.toLowerCase().includes(needle) ||
        row.rep.toLowerCase().includes(needle) ||
        row.van.toLowerCase().includes(needle)
      );
    });
  }, [rows, query, state]);

  const sorted = useMemo(
    () => sortBy(filtered, (row) => masterValue(row, sort.key as MasterKey), sort.dir),
    [filtered, sort],
  );

  const stops = useMemo<StopRow[]>(() => {
    const from = routeId === "all" ? rows : rows.filter((row) => row.id === routeId);
    return from
      .flatMap((row) => row.stops.map((stop) => ({ ...stop, route: row.code, routeId: row.id })))
      .sort((a, b) => a.at.localeCompare(b.at));
  }, [rows, routeId]);

  const stopPageRows = pageOf(stops, stopPage, STOP_PAGE_SIZE);
  const plannedStops = rows.reduce((total, row) => total + row.plannedVisits, 0);
  const valueToday = rows.reduce((total, row) => total + row.valueToday, 0);
  const filtering = query.trim() !== "" || state !== "all";

  const onSortChange = (key: string) => {
    setSort((current) =>
      current.key === key ? { key, dir: current.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );
  };

  const columns: ReadonlyArray<DataColumn<RouteRun>> = [
    {
      key: "code",
      header: t("routes.columns.route"),
      sortable: true,
      mono: true,
      className: s.colRoute,
      cell: (row) => row.code,
    },
    { key: "rep", header: t("routes.columns.rep"), sortable: true, className: s.colRep, cell: (row) => row.rep },
    { key: "van", header: t("routes.columns.van"), sortable: true, mono: true, className: s.colVan, cell: (row) => row.van },
    {
      key: "state",
      header: t("routes.columns.state"),
      sortable: true,
      className: s.colState,
      cell: (row) => {
        const face = routeStatus[row.state];
        return (
          <Pill tone={face.tone} dot>
            {t(face.labelKey)}
          </Pill>
        );
      },
    },
    {
      key: "stops",
      header: t("routes.columns.stops"),
      sortable: true,
      className: s.colStops,
      cell: (row) => (
        <span className={s.progress}>
          <span className={s.count}>
            {t("routes.progress", {
              done: isolate(String(row.completedVisits)),
              planned: isolate(String(row.plannedVisits)),
            })}
          </span>
          <span className={s.bar} aria-hidden="true">
            <span
              className={s.fill}
              style={{ inlineSize: `${Math.round((row.completedVisits / Math.max(1, row.plannedVisits)) * 100)}%` }}
            />
          </span>
        </span>
      ),
    },
    {
      key: "missed",
      header: t("routes.columns.missed"),
      sortable: true,
      align: "end",
      mono: true,
      className: s.colMissed,
      cell: (row) => (
        <span className={row.missedVisits > 0 ? s.missed : undefined}>
          <span className={s.cellLabel}>{t("routes.columns.missed")}</span>
          {row.missedVisits}
        </span>
      ),
    },
    {
      key: "value",
      header: t("routes.columns.value"),
      sortable: true,
      align: "end",
      mono: true,
      className: s.colValue,
      cell: (row) => money(row.valueToday),
    },
  ];

  const stopColumns: ReadonlyArray<DataColumn<StopRow>> = [
    {
      key: "time",
      header: t("routes.stopColumns.time"),
      mono: true,
      className: s.colTime,
      cell: (row) => <span dir="ltr">{clock(row.at)}</span>,
    },
    { key: "outlet", header: t("routes.stopColumns.outlet"), className: s.colOutlet, cell: (row) => row.outlet },
    { key: "channel", header: t("routes.stopColumns.channel"), className: s.colChannel, cell: (row) => row.channel },
    {
      key: "status",
      header: t("routes.stopColumns.status"),
      className: s.colStopState,
      cell: (row) => {
        const face = stopStatus[row.status];
        return <Pill tone={face.tone}>{t(face.labelKey)}</Pill>;
      },
    },
    {
      key: "value",
      header: t("routes.stopColumns.value"),
      align: "end",
      mono: true,
      className: s.colStopValue,
      cell: (row) => (row.orderValue === null ? <span className={s.none}>—</span> : money(row.orderValue)),
    },
  ];

  return (
    <>
      <PageHeader
        title={t("routes.title")}
        meta={t("routes.meta", { routes: rows.length, stops: plannedStops, value: money(valueToday) })}
        actions={
          <>
            <Can permission="routes:print">
              <Button onClick={exportSheet} disabled={!sheetReady}>
                {t("routes.print")}
              </Button>
            </Can>
            <Can permission="routes:plan">
              <Button variant="primary" disabled={!isToday} onClick={() => setPlanOpen(true)}>
                {t("routes.plan")}
              </Button>
            </Can>
          </>
        }
      />
      {planned ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setPlanned(null)}>
          {t("routes.planDone", { code: isolate(planned?.code ?? ""), stops: isolate(String(planned?.stops ?? 0)) })}
        </Notice>
      ) : null}

      <Panel
        title={t("routes.panel")}
        note={routes.data && filtering ? t("routes.progress", { done: sorted.length, planned: rows.length }) : undefined}
      >
        {routes.data ? (
          <DataTable
            className={s.master}
            columns={columns}
            rows={sorted}
            rowKey={(row) => row.id}
            sort={sort}
            onSortChange={onSortChange}
            toolbar={
              <>
                <SearchField
                  label={t("routes.search")}
                  placeholder={t("routes.search")}
                  variant="surface"
                  value={query}
                  onValueChange={setQuery}
                />
                <Select
                  label={t("routes.columns.state")}
                  value={state}
                  onChange={setState}
                  options={[
                    { value: "all", label: t("routes.allStates") },
                    { value: "on-route", label: t("status.route.on-route") },
                    { value: "loading", label: t("status.route.loading") },
                    { value: "delayed", label: t("status.route.delayed") },
                    { value: "closed", label: t("status.route.closed") },
                  ]}
                />
              </>
            }
            empty={
              <EmptyState
                title={t("routes.noMatch")}
                action={
                  filtering ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setQuery("");
                        setState("all");
                      }}
                    >
                      {t("routes.clear")}
                    </Button>
                  ) : undefined
                }
              >
                {t("routes.noMatchBody")}
              </EmptyState>
            }
          />
        ) : routes.isError ? (
          <ErrorNote onRetry={() => void routes.refetch()}>{t("routes.error")}</ErrorNote>
        ) : (
          <SkeletonRows rows={6} />
        )}
      </Panel>

      <Panel title={t("routes.stopsPanel")} className={s.stopsPanel}>
        {routes.data ? (
          <DataTable
            className={s.stops}
            columns={stopColumns}
            rows={stopPageRows}
            rowKey={(row) => row.id}
            page={{ index: stopPage, size: STOP_PAGE_SIZE, total: stops.length }}
            onPageChange={setStopPage}
            labels={{
              range: (from, to, total) =>
                t("common.pager.range", {
                  from: isolate(String(from)),
                  to: isolate(String(to)),
                  total: isolate(String(total)),
                }),
              page: (current, pages) => t("common.pager.page", { page: current, pages }),
              previous: t("common.pager.previous"),
              next: t("common.pager.next"),
            }}
            toolbar={
              <Select
                label={t("routes.columns.route")}
                value={routeId}
                onChange={(value) => {
                  setRouteId(value);
                  setStopPage(0);
                }}
                options={[
                  { value: "all", label: t("routes.allRoutes") },
                  ...rows.map((row) => ({ value: row.id, label: `${row.code} · ${row.rep}` })),
                ]}
              />
            }
            empty={
              <EmptyState title={t("routes.stopsEmpty")}>{t("routes.stopsEmptyBody")}</EmptyState>
            }
          />
        ) : (
          <SkeletonRows rows={5} />
        )}
      </Panel>
      {planOpen ? (
        <PlanRouteDialog onClose={() => setPlanOpen(false)} onPlanned={(code, stops) => setPlanned({ code, stops })} />
      ) : null}
    </>
  );
}
