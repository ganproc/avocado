import { useTranslation } from "react-i18next";
import { EmptyState, PageHeader } from "../ui";
import { useAccess } from "./AccessContext";

/**
 * Shown in place of a screen the acting user may not open. The address stays
 * as it was, so the failure is visible and the link stays shareable.
 */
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
