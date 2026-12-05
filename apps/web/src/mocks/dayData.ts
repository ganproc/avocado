import type {
  DayRef,
  DaySummary,
  ExceptionItem,
  Order,
  Receivable,
  RouteRun,
  StockRow,
} from "../domain/types";
import { DAYS, TODAY, exceptions, orders, receivables, routes, stock, summary } from "./data";

/**
 * Every day the depot can open, derived from the same seed the app has always
 * shown. Today is handed back untouched, record for record, so the numbers
 * already signed off never move. A past day is built from its own day figures
 * with a generator seeded by the date, so it reads the same on every reload.
 */
export interface DayBundle {
  summary: DaySummary;
  routes: RouteRun[];
  orders: Order[];
  stock: StockRow[];
  receivables: Receivable[];
  exceptions: ExceptionItem[];
}

function seeded(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (value: string): number => {
  let out = 0;
  for (let i = 0; i < value.length; i += 1) out = (out * 31 + value.charCodeAt(i)) | 0;
  return out;
};

/** Split a total into parts that add back to it exactly. */
function spread(total: number, weights: number[]): number[] {
  const sum = weights.reduce((all, weight) => all + weight, 0) || 1;
  const parts = weights.map((weight) => Math.round((total * weight) / sum));
  const drift = total - parts.reduce((all, part) => all + part, 0);
  if (parts.length) parts[parts.length - 1] += drift;
  return parts;
}

export function dayRef(date: string): DayRef {
  return DAYS.find((day) => day.date === date) ?? DAYS[DAYS.length - 1];
}

export function isKnownDay(date: string): boolean {
  return DAYS.some((day) => day.date === date);
}

/** The trend ends on the day being read, so its last point is that day. */
function trendTo(date: string, pick: (day: DayRef) => number): number[] {
  const end = Math.max(0, DAYS.findIndex((day) => day.date === date));
  return DAYS.slice(Math.max(0, end - 6), end + 1).map(pick);
}

function summaryFor(date: string): DaySummary {
  const ref = dayRef(date);
  return {
    ...summary,
    date: ref.date,
    cycleDay: ref.cycleDay,
    netSales: ref.netSales,
    salesTrend: trendTo(date, (day) => day.netSales),
    orders: ref.orders,
    ordersTrend: trendTo(date, (day) => day.orders),
    visitsDone: ref.visitsDone,
    visitsTrend: trendTo(date, (day) => day.visitsDone),
    // The day is over, so the board is read at its close.
    nowLabel: "19:00",
    closed: true,
  };
}

function routesFor(date: string): RouteRun[] {
  const ref = dayRef(date);
  const random = seeded(hash(date));
  const values = spread(ref.netSales, routes.map((route) => route.plannedVisits));
  const visits = spread(ref.visitsDone, routes.map((route) => route.plannedVisits));

  return routes.map((route, index) => {
    const completed = Math.min(visits[index], route.plannedVisits);
    const routeValue = values[index];
    const doneWeights = route.stops.map((_, stopIndex) =>
      stopIndex < completed ? 0.6 + random() : 0,
    );
    const stopValues = spread(routeValue, doneWeights.map((weight) => weight || 0.0001));

    const stops = route.stops.map((stop, stopIndex) => {
      const done = stopIndex < completed;
      if (done) {
        return { ...stop, at: `${date}T${stop.at.slice(11, 16)}:00`, status: "done" as const, orderValue: stopValues[stopIndex] };
      }
      return {
        ...stop,
        at: `${date}T${stop.at.slice(11, 16)}:00`,
        status: "missed" as const,
        orderValue: null,
      };
    });

    return {
      ...route,
      state: "closed" as const,
      completedVisits: completed,
      missedVisits: route.plannedVisits - completed,
      // The route's own share of the day, so the seven routes add up to it.
      valueToday: routeValue,
      stops,
    };
  });
}

const ORDER_STATUSES = ["delivered", "confirmed", "delivered", "confirmed", "held", "delivered"] as const;

function ordersFor(date: string): Order[] {
  const ref = dayRef(date);
  const random = seeded(hash(date) + 7);
  const seed = orders;
  const values = spread(ref.netSales, seed.map((order) => order.lines));
  const minute = (index: number) => {
    const total = 8 * 60 + Math.round((index / seed.length) * 600) + Math.round(random() * 12);
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  };
  return seed.map((order, index) => ({
    ...order,
    id: `SO-${date.slice(2, 4)}${date.slice(5, 7)}${date.slice(8, 10)}-0${418 + index}`,
    placedAt: `${date}T${minute(index)}:00`,
    value: values[index],
    status: index === seed.length - 1 ? "draft" : ORDER_STATUSES[index % ORDER_STATUSES.length],
  }));
}

function stockFor(date: string): StockRow[] {
  const random = seeded(hash(date) + 11);
  return stock.map((row) => {
    const onHand = Math.round(row.onHand * (0.8 + random() * 0.45));
    const dailyRate = Math.round(row.dailyRate * (0.9 + random() * 0.2));
    const coverDays = Math.round((onHand / dailyRate) * 10) / 10;
    return {
      ...row,
      onHand,
      dailyRate,
      coverDays,
      state: coverDays < 4 ? "short" : coverDays < 7 ? "watch" : "healthy",
    };
  });
}

function receivablesFor(date: string): Receivable[] {
  const random = seeded(hash(date) + 13);
  const shift = Math.round((hash(TODAY) - hash(date)) / 86400000) || 0;
  return receivables.map((row) => {
    const balance = Math.round(row.balance * (0.82 + random() * 0.34));
    const daysOverdue = Math.max(0, row.daysOverdue - Math.abs(shift) * 0 + Math.round(random() * 6));
    const bucket: Receivable["bucket"] =
      daysOverdue === 0 ? "current" : daysOverdue <= 15 ? "d1_15" : daysOverdue <= 30 ? "d16_30" : "d30_plus";
    return { ...row, balance, daysOverdue, bucket, held: daysOverdue > 30 };
  });
}

function exceptionsFor(date: string, dayStock: StockRow[], dayReceivables: Receivable[]): ExceptionItem[] {
  const at = (time: string) => `${date}T${time}:00`;
  const worst = [...dayReceivables].sort((a, b) => b.daysOverdue - a.daysOverdue)[0];
  const thin = [...dayStock].sort((a, b) => a.coverDays - b.coverDays)[0];
  return exceptions.map((item) => {
    if (item.kind === "credit-hold" && worst) {
      return {
        ...item,
        title: `${worst.outlet} ${worst.daysOverdue} days past due`,
        detail: `EGP ${worst.balance.toLocaleString("en-GB")} on a ${worst.creditLimit.toLocaleString("en-GB")} limit, ${worst.daysOverdue} days past due.${worst.held ? " Two orders held." : ""}`,
        at: at(item.at.slice(11, 16)),
      };
    }
    if (item.kind === "stock-out" && thin) {
      return {
        ...item,
        title: `${thin.name} runs out in ${thin.coverDays.toFixed(1)} days`,
        detail: `${thin.onHand} units against ${thin.dailyRate} a day. Next inbound 9 Dec.`,
        at: at(item.at.slice(11, 16)),
      };
    }
    return { ...item, at: at(item.at.slice(11, 16)) };
  });
}

/** Today's bundle is the live one the depot writes to; a past day is read-only. */
export function dayBundle(
  date: string,
  live: { summary: DaySummary; routes: RouteRun[]; orders: Order[] },
): DayBundle {
  if (date === TODAY) {
    return {
      summary: live.summary,
      routes: live.routes,
      orders: live.orders,
      stock,
      receivables,
      exceptions,
    };
  }
  const dayStock = stockFor(date);
  const dayReceivables = receivablesFor(date);
  return {
    summary: summaryFor(date),
    routes: routesFor(date),
    orders: ordersFor(date),
    stock: dayStock,
    receivables: dayReceivables,
    exceptions: exceptionsFor(date, dayStock, dayReceivables),
  };
}
