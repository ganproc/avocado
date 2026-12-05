import { useTranslation } from "react-i18next";
import { useDay } from "../api/queries";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Orders() {
  const { t } = useTranslation();
  const day = useDay();

  return (
    <>
      <PageHeader
        title={t("orders.title")}
        meta={t("orders.meta")}
        actions={<Button variant="primary">{t("dashboard.actions.newOrder")}</Button>}
      />

      <Panel
        title={t("orders.panel")}
        note={day.data ? t("orders.panelNote", { count: day.data.orders }) : undefined}
      >
        <EmptyState
          title={t("orders.emptyTitle")}
          items={t("orders.items", { returnObjects: true }) as string[]}
        >
          {t("orders.emptyBody")}
        </EmptyState>
      </Panel>
    </>
  );
}
