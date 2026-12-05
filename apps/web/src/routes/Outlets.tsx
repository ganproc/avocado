import { useTranslation } from "react-i18next";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Outlets() {
  const { t } = useTranslation();

  return (
    <>
      <PageHeader
        title={t("outlets.title")}
        meta={t("outlets.meta")}
        actions={
          <>
            <Button>{t("outlets.import")}</Button>
            <Button variant="primary">{t("outlets.add")}</Button>
          </>
        }
      />

      <Panel title={t("outlets.panel")}>
        <EmptyState
          title={t("outlets.emptyTitle")}
          items={t("outlets.items", { returnObjects: true }) as string[]}
        >
          {t("outlets.emptyBody")}
        </EmptyState>
      </Panel>
    </>
  );
}
