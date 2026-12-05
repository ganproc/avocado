import { IconChevron, IconSearch } from "../ui/Icons";

export function Header() {
  return (
    <header className="hdr shell__header">
      <div className="hdr__brand">
        <span className="hdr__word">AVOCADO</span>
        <span className="hdr__tagline">Distribution control</span>
      </div>

      <button type="button" className="hdr__day">
        <span>Sat 5 Dec</span>
        <small>Q4 · day 5</small>
        <IconChevron />
      </button>

      <label className="hdr__search">
        <IconSearch />
        <span className="visually-hidden">Search outlets, orders and SKUs</span>
        <input type="search" placeholder="Search outlets, orders, SKUs" />
      </label>

      <span className="hdr__spacer" />

      <div className="hdr__user">
        <span className="hdr__avatar">HF</span>
        <span>Hana Fahmy</span>
      </div>
    </header>
  );
}
