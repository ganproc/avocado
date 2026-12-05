import { useState } from "react";
import { Button, SearchField, cx } from "../ui";
import { IconChevron } from "../ui/Icons";
import s from "./Header.module.css";

export function Header({ className }: { className?: string }) {
  const [query, setQuery] = useState("");

  return (
    <header className={cx(s.hdr, className)}>
      <div className={s.brand}>
        <span className={s.word}>AVOCADO</span>
        <span className={s.tagline}>Distribution control</span>
      </div>

      <Button variant="bare" className={s.day} iconRight={<IconChevron />}>
        <span>Sat 5 Dec</span>
        <small>Q4 · day 5</small>
      </Button>

      <div className={s.search}>
        <SearchField
          label="Search outlets, orders and SKUs"
          placeholder="Search outlets, orders, SKUs"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <span className={s.spacer} />

      <div className={s.user}>
        <span className={s.avatar}>HF</span>
        <span>Hana Fahmy</span>
      </div>
    </header>
  );
}
