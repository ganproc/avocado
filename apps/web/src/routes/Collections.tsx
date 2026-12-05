import { useTranslation } from "react-i18next";
import { useDay } from "../api/queries";
import { money } from "../domain/format";
import { Button, EmptyState, PageHeader, Panel } from "../ui";

export function Collections() {
  const { t } = useTranslation();
  const day = useDay();

  return (
    <>
      <PageHeader
        title={t("collections.title")}
        meta={t("collections.meta")}
        actions={
          <>
            <Button>{t("collections.payment")}</Button>
            <Button variant="primary">{t("collections.statement")}</Button>
          </>
        }
      />

      <Panel
        title={t("collections.panel")}
        note={
          day.data
            ? t("collections.panelNote", {
                open: money(day.data.outstanding),
                overdue: money(day.data.overdue30),
              })
            : undefined
        }
      >
        <EmptyState
          title={t("collections.emptyTitle")}
          items={t("collections.items", { returnObjects: true }) as string[]}
        >
          {t("collections.emptyBody")}
        </EmptyState>
      </Panel>
    </>
  );
}
