import { Can } from "../access";
import { useSelectedDay } from "../app/DayContext";
import { Notice } from "../ui";
import { AddOutletDialog } from "../features/actions/AddOutletDialog";
import { ImportOutletsDialog } from "../features/actions/ImportOutletsDialog";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useOutlets } from "../api/queries";
import { isolate, money, shortDate, keepWhole } from "../domain/format";
import { outletStatus } from "../domain/status";
import type { Outlet } from "../domain/types";
import {
  Button,
  DataTable,
  ErrorNote,
  EmptyState,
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
import s from "./Outlets.module.css";

const PAGE_SIZE = 25;

type SortKey = "name" | "channel" | "area" | "route" | "rep" | "balance" | "state" | "lastVisit";

const sortValue = (row: Outlet, key: SortKey): string | number => {
  switch (key) {
    case "balance":
      return row.balance;
    case "state":
      return row.state;
    case "lastVisit":
      return row.lastVisit;
    default:
      return row[key];
  }
};

export function Outlets() {
  const { t } = useTranslation();
  const { isToday } = useSelectedDay();
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [imported, setImported] = useState<number | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  const outlets = useOutlets();
  const [params, setParams] = useSearchParams();
  // A search hit arrives with the words already in the field.
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [channel, setChannel] = useState("all");
  const [credit, setCredit] = useState("all");
  const [route, setRoute] = useState("all");
  const [sort, setSort] = useState<DataSort>({ key: "name", dir: "asc" });
  const [pageIndex, setPageIndex] = useState(0);

  const rows = outlets.data ?? [];

  const channels = useMemo(() => [...new Set(rows.map((row) => row.channel))].sort(), [rows]);
  const routes = useMemo(() => [...new Set(rows.map((row) => row.route))].sort(), [rows]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (channel !== "all" && row.channel !== channel) return false;
      if (credit !== "all" && row.state !== credit) return false;
      if (route !== "all" && row.route !== route) return false;
      if (!needle) return true;
      return (
        row.name.toLowerCase().includes(needle) ||
        row.area.toLowerCase().includes(needle) ||
        row.rep.toLowerCase().includes(needle) ||
        row.id.toLowerCase().includes(needle)
      );
    });
  }, [rows, query, channel, credit, route]);

  const sorted = useMemo(
    () => sortBy(filtered, (row) => sortValue(row, sort.key as SortKey), sort.dir),
    [filtered, sort],
  );

  const page = pageOf(sorted, pageIndex, PAGE_SIZE);
  const filtering = query.trim() !== "" || channel !== "all" || credit !== "all" || route !== "all";

  const dropQueryParam = () => {
    if (!params.has("q")) return;
    const next = new URLSearchParams(params);
    next.delete("q");
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    dropQueryParam();
    setQuery("");
    setChannel("all");
    setCredit("all");
    setRoute("all");
    setPageIndex(0);
  };

  const onSortChange = (key: string) => {
    setSort((current) =>
      current.key === key ? { key, dir: current.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );
    setPageIndex(0);
  };

  const columns: ReadonlyArray<DataColumn<Outlet>> = [
    {
      key: "name",
      header: t("outlets.columns.outlet"),
      sortable: true,
      className: s.colOutlet,
      cell: (row) => <span className={s.name}>{row.name}</span>,
    },
    { key: "channel", header: t("outlets.columns.channel"), sortable: true, className: s.colChannel, cell: (row) => row.channel },
    { key: "area", header: t("outlets.columns.area"), sortable: true, className: s.colArea, cell: (row) => row.area },
    { key: "route", header: t("outlets.columns.route"), sortable: true, mono: true, className: s.colRoute, cell: (row) => row.route },
    { key: "rep", header: t("outlets.columns.rep"), sortable: true, className: s.colRep, cell: (row) => row.rep },
    {
      key: "balance",
      header: t("outlets.columns.balance"),
      align: "end",
      mono: true,
      sortable: true,
      className: s.colBalance,
      cell: (row) => (
        <span className={row.balance > row.creditLimit ? s.over : undefined}>{money(row.balance)}</span>
      ),
    },
    {
      key: "state",
      header: t("outlets.columns.credit"),
      sortable: true,
      className: s.colCredit,
      cell: (row) => {
        const face = outletStatus[row.state];
        return (
          <Pill tone={face.tone} dot>
            {t(face.labelKey)}
          </Pill>
        );
      },
    },
    {
      key: "lastVisit",
      header: t("outlets.columns.lastVisit"),
      align: "end",
      mono: true,
      sortable: true,
      className: s.colLastVisit,
      cell: (row) => (
        <>
          <span className={s.cellLabel}>{t("outlets.columns.lastVisit")}</span>
          {shortDate(row.lastVisit)}
        </>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t("outlets.title")}
        meta={t("outlets.meta")}
        actions={
          <>
            <Can permission="outlets:import">
              <Button disabled={!isToday} onClick={() => setImportOpen(true)}>
                {t("outlets.import")}
              </Button>
            </Can>
            <Can permission="outlets:create">
              <Button variant="primary" disabled={!isToday} onClick={() => setAddOpen(true)}>
                {t("outlets.add")}
              </Button>
            </Can>
          </>
        }
      />

      {imported ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setImported(null)}>
          {t("outlets.imported", { count: isolate(String(imported)) })}
        </Notice>
      ) : null}
      {added ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setAdded(null)}>
          {t("outlets.added", { outlet: isolate(keepWhole(added as string)) })}
        </Notice>
      ) : null}
      <Panel
        title={t("outlets.panel")}
        note={outlets.data ? t("outlets.count", { shown: sorted.length, total: rows.length }) : undefined}
      >
        {outlets.data ? (
          <DataTable
            className={s.outlets}
            columns={columns}
            rows={page}
            rowKey={(row) => row.id}
            sort={sort}
            onSortChange={onSortChange}
            page={{ index: pageIndex, size: PAGE_SIZE, total: sorted.length }}
            onPageChange={setPageIndex}
            labels={{
              // The numbers are isolated so an RTL paragraph cannot reorder a range
              // into "25\u20131".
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
              <>
                <SearchField
                  label={t("outlets.search")}
                  placeholder={t("outlets.search")}
                  variant="surface"
                  value={query}
                  onValueChange={(value) => {
                    setQuery(value);
                    setPageIndex(0);
                    dropQueryParam();
                  }}
                />
                <Select
                  label={t("outlets.columns.channel")}
                  value={channel}
                  onChange={(value) => {
                    setChannel(value);
                    setPageIndex(0);
                  }}
                  options={[
                    { value: "all", label: t("outlets.allChannels") },
                    ...channels.map((item) => ({ value: item, label: item })),
                  ]}
                />
                <Select
                  label={t("outlets.columns.credit")}
                  value={credit}
                  onChange={(value) => {
                    setCredit(value);
                    setPageIndex(0);
                  }}
                  options={[
                    { value: "all", label: t("outlets.allCredit") },
                    { value: "active", label: t("status.outlet.active") },
                    { value: "provisional", label: t("status.outlet.provisional") },
                    { value: "held", label: t("status.outlet.held") },
                  ]}
                />
                <Select
                  label={t("outlets.columns.route")}
                  value={route}
                  onChange={(value) => {
                    setRoute(value);
                    setPageIndex(0);
                  }}
                  options={[
                    { value: "all", label: t("outlets.allRoutes") },
                    ...routes.map((item) => ({ value: item, label: item })),
                  ]}
                />
              </>
            }
            empty={
              <EmptyState
                title={t("outlets.noMatch")}
                action={
                  filtering ? (
                    <Button size="sm" onClick={clearFilters}>
                      {t("outlets.clear")}
                    </Button>
                  ) : undefined
                }
              >
                {t("outlets.noMatchBody")}
              </EmptyState>
            }
          />
        ) : outlets.isError ? (
          <ErrorNote onRetry={() => void outlets.refetch()}>{t("outlets.error")}</ErrorNote>
        ) : (
          <SkeletonRows rows={8} />
        )}
      </Panel>
      {importOpen ? (
        <ImportOutletsDialog onClose={() => setImportOpen(false)} onImported={(count) => setImported(count)} />
      ) : null}
      {addOpen ? (
        <AddOutletDialog
          onClose={() => setAddOpen(false)}
          onAdded={(outlet) => setAdded(outlet)}
        />
      ) : null}
    </>
  );
}
