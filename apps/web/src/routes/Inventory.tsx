import { Can } from "../access";
import { StockCountDialog } from "../features/actions/StockCountDialog";
import { useSelectedDay } from "../app/DayContext";
import { Notice } from "../ui";
import { BookReceiptDialog } from "../features/actions/BookReceiptDialog";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useStock } from "../api/queries";
import { isolate, number, keepWhole } from "../domain/format";
import { stockState } from "../domain/status";
import type { StockRow } from "../domain/types";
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
  cx,
  type DataColumn,
  type DataSort,
  sortBy,
} from "../ui";
import s from "./Inventory.module.css";

type SortKey = "sku" | "name" | "category" | "onHand" | "dailyRate" | "coverDays" | "state";

/** Cover is drawn against three weeks: a full bar means the SKU is not the problem. */
const COVER_CEILING = 21;

const sortValue = (row: StockRow, key: SortKey): string | number => {
  switch (key) {
    case "onHand":
      return row.onHand;
    case "dailyRate":
      return row.dailyRate;
    case "coverDays":
      return row.coverDays;
    default:
      return row[key];
  }
};

export function Inventory() {
  const { t } = useTranslation();
  const [countOpen, setCountOpen] = useState(false);
  const [counted, setCounted] = useState<number | null>(null);
  const { isToday } = useSelectedDay();
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [booked, setBooked] = useState<string | null>(null);
  const stock = useStock();
  const [params, setParams] = useSearchParams();
  // A search hit arrives with the words already in the field.
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [category, setCategory] = useState("all");
  const [state, setState] = useState("all");
  const [sort, setSort] = useState<DataSort>({ key: "coverDays", dir: "asc" });

  const rows = stock.data ?? [];

  const categories = useMemo(() => [...new Set(rows.map((row) => row.category))].sort(), [rows]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (category !== "all" && row.category !== category) return false;
      if (state !== "all" && row.state !== state) return false;
      if (!needle) return true;
      return row.name.toLowerCase().includes(needle) || row.sku.toLowerCase().includes(needle);
    });
  }, [rows, query, category, state]);

  const sorted = useMemo(
    () => sortBy(filtered, (row) => sortValue(row, sort.key as SortKey), sort.dir),
    [filtered, sort],
  );

  const dropQueryParam = () => {
    if (!params.has("q")) return;
    const next = new URLSearchParams(params);
    next.delete("q");
    setParams(next, { replace: true });
  };

  const underFive = rows.filter((row) => row.coverDays < 5).length;
  const filtering = query.trim() !== "" || category !== "all" || state !== "all";

  const fillTone: Record<StockRow["state"], string | undefined> = {
    healthy: undefined,
    watch: s.fillWatch,
    short: s.fillShort,
  };

  const onSortChange = (key: string) => {
    setSort((current) =>
      current.key === key ? { key, dir: current.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );
  };

  const columns: ReadonlyArray<DataColumn<StockRow>> = [
    {
      key: "sku",
      header: t("inventory.columns.sku"),
      sortable: true,
      mono: true,
      className: s.colSku,
      cell: (row) => row.sku,
    },
    {
      key: "name",
      header: t("inventory.columns.product"),
      sortable: true,
      className: s.colProduct,
      cell: (row) => <span className={s.product}>{row.name}</span>,
    },
    {
      key: "category",
      header: t("inventory.columns.category"),
      sortable: true,
      className: s.colCategory,
      cell: (row) => row.category,
    },
    {
      key: "onHand",
      header: t("inventory.columns.onHand"),
      sortable: true,
      align: "end",
      mono: true,
      className: s.colOnHand,
      cell: (row) => (
        <>
          <span className={s.cellLabel}>{t("inventory.columns.onHand")}</span>
          {number(row.onHand)}
        </>
      ),
    },
    {
      key: "dailyRate",
      header: t("inventory.columns.rate"),
      sortable: true,
      align: "end",
      mono: true,
      className: s.colRate,
      cell: (row) => (
        <>
          <span className={s.cellLabel}>{t("inventory.columns.rate")}</span>
          {number(row.dailyRate)}
        </>
      ),
    },
    {
      key: "coverDays",
      header: t("inventory.columns.cover"),
      sortable: true,
      className: s.colCover,
      cell: (row) => (
        <span className={s.cover}>
          <span className={s.days}>{t("inventory.cover", { days: isolate(row.coverDays.toFixed(1)) })}</span>
          <span className={s.bar} aria-hidden="true">
            <span
              className={cx(s.fill, fillTone[row.state])}
              style={{ inlineSize: `${Math.min(100, Math.round((row.coverDays / COVER_CEILING) * 100))}%` }}
            />
          </span>
        </span>
      ),
    },
    {
      key: "state",
      header: t("inventory.columns.state"),
      sortable: true,
      className: s.colState,
      cell: (row) => {
        const face = stockState[row.state];
        return (
          <Pill tone={face.tone} dot>
            {t(face.labelKey)}
          </Pill>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader
        title={t("inventory.title")}
        meta={t("inventory.meta", { skus: rows.length, short: underFive })}
        actions={
          <>
            <Can permission="stock:receive">
              <Button disabled={!isToday} onClick={() => setReceiptOpen(true)}>
                {t("inventory.receipt")}
              </Button>
            </Can>
            <Can permission="stock:count">
              <Button variant="primary" disabled={!isToday} onClick={() => setCountOpen(true)}>
                {t("inventory.count")}
              </Button>
            </Can>
          </>
        }
      />
      {counted ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setCounted(null)}>
          {t("inventory.countDone", { count: isolate(String(counted ?? 0)) })}
        </Notice>
      ) : null}

      {booked ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setBooked(null)}>
          {t("inventory.recDone", { sku: isolate(keepWhole(booked as string)) })}
        </Notice>
      ) : null}
      <Panel title={t("inventory.panel")}>
        {stock.data ? (
          <DataTable
            className={s.stock}
            columns={columns}
            rows={sorted}
            rowKey={(row) => row.sku}
            sort={sort}
            onSortChange={onSortChange}
            toolbar={
              <>
                <SearchField
                  label={t("inventory.search")}
                  placeholder={t("inventory.search")}
                  variant="surface"
                  value={query}
                  onValueChange={(value) => {
                    setQuery(value);
                    dropQueryParam();
                  }}
                />
                <Select
                  label={t("inventory.columns.category")}
                  value={category}
                  onChange={setCategory}
                  options={[
                    { value: "all", label: t("inventory.allCategories") },
                    ...categories.map((item) => ({ value: item, label: item })),
                  ]}
                />
                <Select
                  label={t("inventory.columns.state")}
                  value={state}
                  onChange={setState}
                  options={[
                    { value: "all", label: t("inventory.allStates") },
                    { value: "healthy", label: t("status.stock.healthy") },
                    { value: "watch", label: t("status.stock.watch") },
                    { value: "short", label: t("status.stock.short") },
                  ]}
                />
              </>
            }
            empty={
              <EmptyState
                title={t("inventory.noMatch")}
                action={
                  filtering ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setQuery("");
                        setCategory("all");
                        setState("all");
                        dropQueryParam();
                      }}
                    >
                      {t("inventory.clear")}
                    </Button>
                  ) : undefined
                }
              >
                {t("inventory.noMatchBody")}
              </EmptyState>
            }
          />
        ) : stock.isError ? (
          <ErrorNote onRetry={() => void stock.refetch()}>{t("inventory.error")}</ErrorNote>
        ) : (
          <SkeletonRows rows={8} />
        )}
      </Panel>
      {receiptOpen ? (
        <BookReceiptDialog
          onClose={() => setReceiptOpen(false)}
          onBooked={(sku) => setBooked(sku)}
        />
      ) : null}
      {countOpen ? (
        <StockCountDialog onClose={() => setCountOpen(false)} onCounted={(count) => setCounted(count)} />
      ) : null}
    </>
  );
}
