import { Can } from "../access";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useDay, useOrders } from "../api/queries";
import { isolate, keepWhole, moneyNoBreak } from "../domain/format";
import { useNewOrder } from "../features/new-order/NewOrderProvider";
import { Button, ErrorNote, Notice, PageHeader, Panel, SkeletonRows } from "../ui";
import { OrderBook } from "./OrderBook";

export function Orders() {
  const { t } = useTranslation();
  const orders = useOrders();
  const day = useDay();
  const [params, setParams] = useSearchParams();
  const needle = (params.get("q") ?? "").trim().toLowerCase();
  const newOrder = useNewOrder();
  const fresh = newOrder.lastCreated;

  // A search hit lands on the orders it matched, not on the whole book.
  const rows = orders.data ?? [];
  const shown = needle
    ? rows.filter(
        (row) =>
          row.id.toLowerCase().includes(needle) ||
          row.outlet.toLowerCase().includes(needle) ||
          row.rep.toLowerCase().includes(needle),
      )
    : rows;

  const clearMatch = () => {
    const next = new URLSearchParams(params);
    next.delete("q");
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageHeader
        title={t("orders.title")}
        meta={t("orders.meta")}
        actions={
          <Can permission="orders:create">
            <Button variant="primary" onClick={newOrder.open}>
              {t("dashboard.actions.newOrder")}
            </Button>
          </Can>
        }
      />

      <Panel
        title={t("orders.panel")}
        note={
          orders.data
            ? needle
              ? t("orders.panelNote", { count: shown.length })
              : t("orders.latestOf", { count: rows.length, total: day.data?.orders ?? rows.length })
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
        {needle ? (
          <Notice align="panel" dismissLabel={t("orders.clearMatch")} onDismiss={clearMatch}>
            {t("orders.matched", { count: shown.length, query: isolate(keepWhole(params.get("q") ?? "")) })}
          </Notice>
        ) : null}
        {orders.data ? (
          <OrderBook rows={shown} freshId={fresh?.id ?? null} />
        ) : orders.isError ? (
          <ErrorNote onRetry={() => void orders.refetch()}>{t("orders.error")}</ErrorNote>
        ) : (
          <SkeletonRows rows={6} />
        )}
      </Panel>
    </>
  );
}
