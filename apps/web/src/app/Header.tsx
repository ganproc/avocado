import { useTranslation } from "react-i18next";
import { useSelectedDay } from "./DayContext";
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
  const { date, setDate, days } = useSelectedDay();

  return (
    <header className={cx(s.hdr, className)}>
      <div className={s.brand}>
        <span className={s.word}>{t("app.name")}</span>
        <span className={s.tagline}>{t("app.tagline")}</span>
      </div>

      {/* The depot works one day at a time: this picks which day every screen
          reads, and the sheet has seven of them. */}
      <Select
        label={t("header.dayLabel")}
        variant="chrome"
        className={s.daySelect}
        value={date}
        onChange={setDate}
        placeholder={shortDate(date)}
        options={days.map((day) => ({
          value: day.date,
          label: t("header.dayOption", { date: shortDate(day.date), day: day.cycleDay }),
        }))}
      />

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
