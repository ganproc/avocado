import { useTranslation } from "react-i18next";
import { useDay } from "../api/queries";
import { shortDate } from "../domain/format";
import { LOCALES, useLocale, type Locale } from "../i18n";
import { Select, cx } from "../ui";
import { GlobalSearch } from "./GlobalSearch";
import s from "./Header.module.css";

const localeNames: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
};

export function Header({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const day = useDay();
  const date = day.data?.date ?? "2026-12-05";

  return (
    <header className={cx(s.hdr, className)}>
      <div className={s.brand}>
        <span className={s.word}>{t("app.name")}</span>
        <span className={s.tagline}>{t("app.tagline")}</span>
      </div>

      {/* The depot works one day at a time and the app holds one sheet, so this
          is the day it is, not a control that moves. */}
      <div className={s.day} role="group" aria-label={t("header.dayLabel")}>
        <span>{shortDate(date)}</span>
        <small>{t("header.cycle", { day: day.data?.cycleDay ?? 5 })}</small>
      </div>

      <GlobalSearch className={s.search} />

      <span className={s.spacer} />

      <Select
        label={t("header.language")}
        variant="chrome"
        className={s.locale}
        value={locale}
        onChange={setLocale}
        options={LOCALES.map((value) => ({ value, label: localeNames[value] }))}
      />

      <div className={s.user}>
        <span className={s.avatar}>HF</span>
        <span>Hana Fahmy</span>
      </div>
    </header>
  );
}
