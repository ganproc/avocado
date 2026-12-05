const egp = new Intl.NumberFormat("en-EG", {
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat("en-EG", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function money(value: number): string {
  return `EGP ${egp.format(value)}`;
}

export function moneyCompact(value: number): string {
  return `EGP ${compact.format(value)}`;
}

export function number(value: number): string {
  return egp.format(value);
}

export function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function delta(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(1)}%`;
}

/** 14:20 -> 14:20, keeps the depot's 24h clock. */
export function clock(iso: string): string {
  return iso.slice(11, 16);
}

export function hourFraction(iso: string): number {
  const h = Number(iso.slice(11, 13));
  const m = Number(iso.slice(14, 16));
  return h + m / 60;
}

export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}
