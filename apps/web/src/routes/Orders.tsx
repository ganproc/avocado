import { useTranslation } from "react-i18next";
import { useOrders } from "../api/queries";
import { isolate, keepWhole, moneyNoBreak } from "../domain/format";
import { useNewOrder } from "../features/new-order/NewOrderProvider";
import { Button, ErrorNote, Notice, PageHeader, Panel, SkeletonRows } from "../ui";
import { OrderBook } from "./OrderBook";

export function Orders() {
  const { t } = useTranslation();
  const orders = useOrders();
  const newOrder = useNewOrder();
  const fresh = newOrder.lastCreated;

  return (
    <>
      <PageHeader
        title={t("orders.title")}
        meta={t("orders.meta")}
        actions={
          <Button variant="primary" onClick={newOrder.open}>
            {t("dashboard.actions.newOrder")}
          </Button>
        }
      />

      <Panel
        title={t("orders.panel")}
        note={orders.data ? t("orders.panelNote", { count: orders.data.length }) : undefined}
      >
        {fresh ? (
          <Notice dismissLabel={t("newOrder.dismiss")} onDismiss={newOrder.dismiss}>
            {t("newOrder.created", {
                id: isolate(fresh.id),
                outlet: isolate(keepWhole(fresh.outlet)),
                value: isolate(moneyNoBreak(fresh.value)),
              })}
          </Notice>
        ) : null}
        {orders.data ? (
          <OrderBook rows={orders.data} freshId={fresh?.id ?? null} />
        ) : orders.isError ? (
          <ErrorNote onRetry={() => void orders.refetch()}>{t("orders.error")}</ErrorNote>
        ) : (
          <SkeletonRows rows={6} />
        )}
      </Panel>
    </>
  );
}
