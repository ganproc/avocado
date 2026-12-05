import { Can } from "../access";
import { useSelectedDay } from "../app/DayContext";
import { Notice } from "../ui";
import { RecordPaymentDialog } from "../features/actions/RecordPaymentDialog";
import { StatementDialog } from "../features/actions/StatementDialog";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useReceivables } from "../api/queries";
import { isolate, money, number, percent, keepWhole } from "../domain/format";
import { bucketStatus } from "../domain/status";
import type { AgingBucket, Receivable } from "../domain/types";
import {
  Button,
  DataTable,
  EmptyState,
  ErrorNote,
  MetricCell,
  MetricLedger,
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
import s from "./Collections.module.css";

const BUCKETS: AgingBucket[] = ["current", "d1_15", "d16_30", "d30_plus"];

type SortKey = "outlet" | "balance" | "bucket" | "daysOverdue" | "creditLimit" | "utilisation";

const sortValue = (row: Receivable, key: SortKey): string | number => {
  switch (key) {
    case "balance":
      return row.balance;
    case "daysOverdue":
      return row.daysOverdue;
    case "creditLimit":
      return row.creditLimit;
    case "utilisation":
      return row.balance / Math.max(1, row.creditLimit);
    case "bucket":
      return BUCKETS.indexOf(row.bucket);
    default:
      return row[key];
  }
};

export function Collections() {
  const { t } = useTranslation();
  const { isToday } = useSelectedDay();
  const [payOpen, setPayOpen] = useState(false);
  const [statementOpen, setStatementOpen] = useState(false);
  const [paid, setPaid] = useState<string | null>(null);
  const receivables = useReceivables();
  const [query, setQuery] = useState("");
  const [bucket, setBucket] = useState("all");
  const [hold, setHold] = useState("all");
  const [sort, setSort] = useState<DataSort>({ key: "daysOverdue", dir: "desc" });

  const rows = receivables.data ?? [];

  const book = useMemo(() => {
    const totals = BUCKETS.map((key) => {
      const bucketRows = rows.filter((row) => row.bucket === key);
      return {
        key,
        total: bucketRows.reduce((sum, row) => sum + row.balance, 0),
        count: bucketRows.length,
      };
    });
    const all = totals.reduce((sum, item) => sum + item.total, 0);
    return { totals, all };
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (bucket !== "all" && row.bucket !== bucket) return false;
      if (hold === "held" && !row.held) return false;
      if (hold === "open" && row.held) return false;
      if (!needle) return true;
      return row.outlet.toLowerCase().includes(needle) || row.id.toLowerCase().includes(needle);
    });
  }, [rows, query, bucket, hold]);

  const sorted = useMemo(
    () => sortBy(filtered, (row) => sortValue(row, sort.key as SortKey), sort.dir),
    [filtered, sort],
  );

  const over30 = rows
    .filter((row) => row.bucket === "d30_plus")
    .reduce((sum, row) => sum + row.balance, 0);
  const filtering = query.trim() !== "" || bucket !== "all" || hold !== "all";

  const onSortChange = (key: string) => {
    setSort((current) =>
      current.key === key ? { key, dir: current.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );
  };

  const columns: ReadonlyArray<DataColumn<Receivable>> = [
    {
      key: "outlet",
      header: t("collections.columns.outlet"),
      sortable: true,
      className: s.colOutlet,
      cell: (row) => <span className={s.outlet}>{row.outlet}</span>,
    },
    {
      key: "balance",
      header: t("collections.columns.balance"),
      sortable: true,
      align: "end",
      mono: true,
      className: s.colBalance,
      cell: (row) => money(row.balance),
    },
    {
      key: "bucket",
      header: t("collections.columns.bucket"),
      sortable: true,
      className: s.colBucket,
      cell: (row) => {
        const face = bucketStatus[row.bucket];
        return (
          <Pill tone={face.tone} dot>
            {t(face.labelKey)}
          </Pill>
        );
      },
    },
    {
      key: "daysOverdue",
      header: t("collections.columns.overdue"),
      sortable: true,
      align: "end",
      mono: true,
      className: s.colOverdue,
      cell: (row) => (
        <span className={row.daysOverdue > 30 ? s.late : undefined}>
          <span className={s.cellLabel}>{t("collections.columns.overdue")}</span>
          {number(row.daysOverdue)}
        </span>
      ),
    },
    {
      key: "creditLimit",
      header: t("collections.columns.limit"),
      sortable: true,
      align: "end",
      mono: true,
      className: s.colLimit,
      cell: (row) => money(row.creditLimit),
    },
    {
      key: "utilisation",
      header: t("collections.columns.utilisation"),
      sortable: true,
      className: s.colUse,
      cell: (row) => {
        const used = row.balance / Math.max(1, row.creditLimit);
        return (
          <span className={s.use}>
            <span className={cx(s.share, used > 1 && s.over)}>{percent(used)}</span>
            <span className={s.bar} aria-hidden="true">
              <span
                className={cx(s.fill, used > 1 && s.fillOver)}
                style={{ inlineSize: `${Math.min(100, Math.round(used * 100))}%` }}
              />
            </span>
          </span>
        );
      },
    },
    {
      key: "hold",
      header: t("collections.columns.hold"),
      className: s.colHold,
      cell: (row) =>
        row.held ? (
          <Pill tone="crit" dot>
            {t("collections.held")}
          </Pill>
        ) : (
          <span className={s.none}>—</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title={t("collections.title")}
        meta={t("collections.meta", {
          accounts: rows.length,
          open: money(book.all),
          over30: money(over30),
        })}
        actions={
          <>
            <Can permission="payments:record">
              <Button disabled={!isToday} onClick={() => setPayOpen(true)}>
                {t("collections.payment")}
              </Button>
            </Can>
            <Can permission="statements:issue">
              <Button variant="primary" onClick={() => setStatementOpen(true)}>
                {t("collections.statement")}
              </Button>
            </Can>
          </>
        }
      />

      {paid ? (
        <Notice dismissLabel={t("common.dismiss")} onDismiss={() => setPaid(null)}>
          {t("collections.payDone", { outlet: isolate(keepWhole(paid as string)) })}
        </Notice>
      ) : null}
      <MetricLedger label={t("collections.panel")}>
        {book.totals.map((item) => (
          <MetricCell
            key={item.key}
            label={t(bucketStatus[item.key].labelKey)}
            value={money(item.total)}
            foot={t("collections.bucketFoot", {
              count: isolate(String(item.count)),
              share: percent(book.all === 0 ? 0 : item.total / book.all),
            })}
          />
        ))}
      </MetricLedger>

      <Panel title={t("collections.panel")} className={s.panel}>
        {receivables.data ? (
          <DataTable
            className={s.ledger}
            columns={columns}
            rows={sorted}
            rowKey={(row) => row.id}
            sort={sort}
            onSortChange={onSortChange}
            toolbar={
              <>
                <SearchField
                  label={t("collections.search")}
                  placeholder={t("collections.search")}
                  variant="surface"
                  value={query}
                  onValueChange={setQuery}
                />
                <Select
                  label={t("collections.columns.bucket")}
                  value={bucket}
                  onChange={setBucket}
                  options={[
                    { value: "all", label: t("collections.allBuckets") },
                    ...BUCKETS.map((key) => ({ value: key, label: t(bucketStatus[key].labelKey) })),
                  ]}
                />
                <Select
                  label={t("collections.columns.hold")}
                  value={hold}
                  onChange={setHold}
                  options={[
                    { value: "all", label: t("collections.allHolds") },
                    { value: "held", label: t("collections.holdsOn") },
                    { value: "open", label: t("collections.holdsOff") },
                  ]}
                />
              </>
            }
            empty={
              <EmptyState
                title={t("collections.noMatch")}
                action={
                  filtering ? (
                    <Button
                      size="sm"
                      onClick={() => {
                        setQuery("");
                        setBucket("all");
                        setHold("all");
                      }}
                    >
                      {t("collections.clear")}
                    </Button>
                  ) : undefined
                }
              >
                {t("collections.noMatchBody")}
              </EmptyState>
            }
          />
        ) : receivables.isError ? (
          <ErrorNote onRetry={() => void receivables.refetch()}>{t("collections.error")}</ErrorNote>
        ) : (
          <SkeletonRows rows={6} />
        )}
      </Panel>
      {statementOpen ? (
        <StatementDialog onClose={() => setStatementOpen(false)} />
      ) : null}
      {payOpen ? (
        <RecordPaymentDialog
          onClose={() => setPayOpen(false)}
          onPaid={(outlet) => setPaid(outlet)}
        />
      ) : null}
    </>
  );
}
