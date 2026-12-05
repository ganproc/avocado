import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useOrders, useOutlets, useStock } from "../api/queries";
import { money } from "../domain/format";
import { outletStatus, orderStatus, stockState } from "../domain/status";
import { useLocale } from "../i18n";
import { SearchField, cx } from "../ui";
import s from "./GlobalSearch.module.css";

/** Two letters is the point where a match stops being noise. */
const MIN_QUERY = 2;
const PER_GROUP = 4;

interface Hit {
  key: string;
  to: string;
  label: string;
  detail: string;
}

/**
 * The header search: outlets, orders and SKUs in one field.
 *
 * Results mount only while the field has a query, so the header costs nothing
 * on a screen nobody is searching from, and every match is a link to the
 * screen that owns the record.
 */
function SearchResults({ query, onGo }: { query: string; onGo: () => void }) {
  const { t } = useTranslation();
  // The landing keeps the locale, so a reload of a search result stays in the
  // language the search was made in.
  const { locale } = useLocale();
  const outlets = useOutlets();
  const orders = useOrders();
  const stock = useStock();
  const needle = query.trim().toLowerCase();

  const outletHits: Hit[] = (outlets.data ?? [])
    .filter((row) => row.name.toLowerCase().includes(needle) || row.id.toLowerCase().includes(needle))
    .slice(0, PER_GROUP)
    .map((row) => ({
      key: `outlet-${row.id}`,
      to: `/outlets?q=${encodeURIComponent(row.name)}&lang=${locale}`,
      label: row.name,
      detail: `${row.area} · ${t(outletStatus[row.state].labelKey)}`,
    }));

  const orderHits: Hit[] = (orders.data ?? [])
    .filter(
      (row) =>
        row.id.toLowerCase().includes(needle) ||
        row.outlet.toLowerCase().includes(needle) ||
        row.rep.toLowerCase().includes(needle),
    )
    .slice(0, PER_GROUP)
    .map((row) => ({
      key: `order-${row.id}`,
      to: `/orders?q=${encodeURIComponent(row.id)}&lang=${locale}`,
      label: `${row.id} · ${row.outlet}`,
      detail: `${money(row.value)} · ${t(orderStatus[row.status].labelKey)}`,
    }));

  const stockHits: Hit[] = (stock.data ?? [])
    .filter((row) => row.name.toLowerCase().includes(needle) || row.sku.toLowerCase().includes(needle))
    .slice(0, PER_GROUP)
    .map((row) => ({
      key: `sku-${row.sku}`,
      to: `/inventory?q=${encodeURIComponent(row.name)}&lang=${locale}`,
      label: row.name,
      detail: `${row.sku} · ${t(stockState[row.state].labelKey)}`,
    }));

  const groups = [
    { key: "outlets", title: t("header.groups.outlets"), hits: outletHits },
    { key: "orders", title: t("header.groups.orders"), hits: orderHits },
    { key: "skus", title: t("header.groups.skus"), hits: stockHits },
  ].filter((group) => group.hits.length > 0);

  const loading = outlets.isLoading || orders.isLoading || stock.isLoading;

  if (loading && groups.length === 0) {
    return <div className={s.state}>{t("header.searching")}</div>;
  }

  if (groups.length === 0) {
    return (
      <div className={s.state}>
        <strong>{t("header.noMatch")}</strong>
        <span>{t("header.noMatchBody")}</span>
      </div>
    );
  }

  return (
    <div className={s.groups}>
      {groups.map((group) => (
        <div key={group.key} className={s.group}>
          <p className={s.groupTitle}>{group.title}</p>
          {group.hits.map((hit) => (
            <Link key={hit.key} to={hit.to} className={s.hit} onClick={onGo}>
              <span className={s.hitLabel}>{hit.label}</span>
              <span className={s.hitDetail}>{hit.detail}</span>
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

export function GlobalSearch({ className }: { className?: string }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();
  const show = open && trimmed.length >= MIN_QUERY;

  useEffect(() => {
    if (!show) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [show]);

  return (
    <div className={cx(s.wrap, className)} ref={wrap}>
      <SearchField
        label={t("header.search")}
        placeholder={t("header.search")}
        value={query}
        onValueChange={(value) => {
          setQuery(value);
          setOpen(true);
        }}
      />
      {show ? (
        <div className={s.results} role="listbox" aria-label={t("header.search")}>
          <SearchResults
            query={trimmed}
            onGo={() => {
              setOpen(false);
              setQuery("");
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
