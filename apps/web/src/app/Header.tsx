import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useDay } from "../api/queries";
import { shortDate } from "../domain/format";
import { Button, SearchField, cx } from "../ui";
import { IconChevron } from "../ui/Icons";
import { LocaleSwitch } from "./LocaleSwitch";
import s from "./Header.module.css";

export function Header({ className }: { className?: string }) {
  const { t } = useTranslation();
  const day = useDay();
  const [query, setQuery] = useState("");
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

      <div className={s.search}>
        <SearchField
          label={t("header.search")}
          placeholder={t("header.search")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <span className={s.spacer} />

      <LocaleSwitch />

      <div className={s.user}>
        <span className={s.avatar}>HF</span>
        <span>Hana Fahmy</span>
      </div>
    </header>
  );
}
