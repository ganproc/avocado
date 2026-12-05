import { useTranslation } from "react-i18next";
import { ButtonLink, EmptyState, Panel } from "../ui";
import s from "./NotFound.module.css";

export function NotFound() {
  const { t } = useTranslation();

  return (
    <Panel title={t("notFound.panel")}>
      <EmptyState
        title={t("notFound.title")}
        action={
          <ButtonLink to="/" className={s.backLink}>
            {t("notFound.back")}
          </ButtonLink>
        }
      >
        {t("notFound.body")}
      </EmptyState>
    </Panel>
  );
}
