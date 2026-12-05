let tag = "en-GB";
let currencyLabel = "EGP";
let whole = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
let compact = new Intl.NumberFormat(tag, { notation: "compact", maximumFractionDigits: 1 });

/**
 * Figures keep Latin digits in both locales: the tables are built on tabular
 * figures and mixed digit systems break column alignment. Words localise.
 */
export function setFormatLocale(locale: "en" | "ar") {
  tag = locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
  currencyLabel = locale === "ar" ? "ج.م" : "EGP";
  whole = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
  compact = new Intl.NumberFormat(tag, { notation: "compact", maximumFractionDigits: 1 });
}

export function money(value: number): string {
  return `${currencyLabel} ${whole.format(value)}`;
}

/** The same figure for running text: label and number stay one token. */
export function moneyNoBreak(value: number): string {
  return `${currencyLabel}\u00a0${whole.format(value)}`;
}

/** A name kept whole: its spaces stop it splitting across two lines. */
export function keepWhole(text: string): string {
  return text.replace(/ /g, "\u00a0");
}

/** FSI...PDI: keeps a Latin run or a figure intact inside an Arabic sentence. */
export function isolate(text: string): string {
  return `\u2068${text}\u2069`;
}

export function moneyCompact(value: number): string {
  return `${currencyLabel} ${compact.format(value)}`;
}

export function number(value: number): string {
  return whole.format(value);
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

const dayFormatter = () => new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const shortFormatter = () => new Intl.DateTimeFormat(tag, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

function utc(iso: string): Date {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`);
}

/** "Saturday, 5 December" / "السبت، 5 ديسمبر" */
export function longDate(iso: string): string {
  return dayFormatter().format(utc(iso));
}

/** "Sat 5 Dec" */
export function shortDate(iso: string): string {
  return shortFormatter().format(utc(iso));
}
