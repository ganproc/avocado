import { useTranslation } from "react-i18next";
import { Button } from "../ui";
import { LOCALES, useLocale } from "../i18n";
import s from "./LocaleSwitch.module.css";

/** English and Arabic, side by side. The choice survives a reload. */
export function LocaleSwitch() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();

  return (
    <div className={s.switch} role="group" aria-label={t("header.language")}>
      {LOCALES.map((value) => (
        <Button
          key={value}
          variant="bare"
          className={s.chip}
          aria-pressed={value === locale}
          lang={value}
          onClick={() => setLocale(value)}
        >
          {t(`header.${value}`)}
        </Button>
      ))}
    </div>
  );
}
