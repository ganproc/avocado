import { useTranslation } from "react-i18next";
import { useStock } from "../api/queries";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Inventory() {
  const { t } = useTranslation();
  const stock = useStock();
  const short = stock.data?.filter((row) => row.state === "short").length ?? 0;

  return (
    <>
      <PageHeader
        title={t("inventory.title")}
        meta={t("inventory.meta")}
        actions={
          <>
            <Button>{t("inventory.receipt")}</Button>
            <Button variant="primary">{t("inventory.count")}</Button>
          </>
        }
      />

      <Panel
        title={t("inventory.panel")}
        note={stock.data ? t("inventory.panelNote", { count: short }) : undefined}
      >
        <EmptyState
          title={t("inventory.emptyTitle")}
          items={t("inventory.items", { returnObjects: true }) as string[]}
        >
          {t("inventory.emptyBody")}
        </EmptyState>
      </Panel>
    </>
  );
}
