import { useTranslation } from "react-i18next";
import { EmptyState, PageHeader } from "../ui";
import { useAccess } from "./AccessContext";

export function Forbidden() {
  const { t } = useTranslation();
  const { user } = useAccess();
  const disabled = user.status === "disabled";
  return (
    <>
      <PageHeader title={t("access.forbidden.title")} />
      <EmptyState title={disabled ? t("access.forbidden.disabledTitle") : t("access.forbidden.heading")}>
        {disabled ? t("access.forbidden.disabledBody") : t("access.forbidden.body")}
      </EmptyState>
    </>
  );
}
