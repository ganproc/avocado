import { useTranslation } from "react-i18next";
import { useDay } from "../api/queries";
import { shortDate } from "../domain/format";
import { LOCALES, useLocale, type Locale } from "../i18n";
import { Button, Select, cx } from "../ui";
import { IconChevron } from "../ui/Icons";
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

      <Button variant="bare" className={s.day} iconRight={<IconChevron />}>
        <span>{shortDate(date)}</span>
        <small>{t("header.cycle", { day: day.data?.cycleDay ?? 5 })}</small>
      </Button>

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
