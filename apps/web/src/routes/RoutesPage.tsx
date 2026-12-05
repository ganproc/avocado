import { useTranslation } from "react-i18next";
import { useRoutes } from "../api/queries";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function RoutesPage() {
  const { t } = useTranslation();
  const routes = useRoutes();
  const planned = routes.data?.reduce((total, route) => total + route.plannedVisits, 0) ?? 0;

  return (
    <>
      <PageHeader
        title={t("routes.title")}
        meta={t("routes.meta", { planned })}
        actions={
          <>
            <Button>{t("routes.print")}</Button>
            <Button variant="primary">{t("routes.plan")}</Button>
          </>
        }
      />

      <Panel title={t("routes.panel")}>
        <EmptyState
          title={t("routes.emptyTitle")}
          items={t("routes.items", { returnObjects: true }) as string[]}
        >
          {t("routes.emptyBody")}
        </EmptyState>
      </Panel>
    </>
  );
}
