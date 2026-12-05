export type RouteState = "on-route" | "loading" | "closed" | "delayed" | "planned";
export type StopStatus = "done" | "planned" | "missed";
export type OrderStatus = "confirmed" | "delivered" | "held" | "draft";
export type StockState = "healthy" | "watch" | "short";
export type OutletState = "active" | "provisional" | "held";
export type AgingBucket = "current" | "d1_15" | "d16_30" | "d30_plus";

export interface Stop {
  id: string;
  outlet: string;
  channel: string;
  at: string;
  minutes: number;
  status: StopStatus;
  orderValue: number | null;
}

export interface RouteRun {
  id: string;
  code: string;
  rep: string;
  van: string;
  state: RouteState;
  plannedVisits: number;
  completedVisits: number;
  missedVisits: number;
  valueToday: number;
  stops: Stop[];
}

export interface Visit {
  id: string;
  stopId: string;
  outlet: string;
  outcome: "order" | "no-order";
  value: number | null;
  note: string;
  at: string;
}

export interface Order {
  id: string;
  placedAt: string;
  outlet: string;
  channel: string;
  rep: string;
  route: string;
  lines: number;
  value: number;
  status: OrderStatus;
}

export interface Outlet {
  id: string;
  name: string;
  channel: string;
  area: string;
  route: string;
  rep: string;
  creditLimit: number;
  balance: number;
  terms: number;
  lastVisit: string;
  rhythm: string;
  state: OutletState;
}

export interface StockRow {
  sku: string;
  name: string;
  category: string;
  onHand: number;
  dailyRate: number;
  coverDays: number;
  state: StockState;
}

export interface Receivable {
  id: string;
  outlet: string;
  balance: number;
  bucket: AgingBucket;
  creditLimit: number;
  daysOverdue: number;
  held: boolean;
}

export interface ExceptionItem {
  id: string;
  kind: "missed-visit" | "credit-hold" | "stock-out" | "price-claim";
  title: string;
  detail: string;
  at: string;
  severity: "critical" | "warning";
  owner: string;
}

/** One day the depot can open: the cycle day and the numbers the day closed on. */
export interface DayRef {
  date: string;
  cycleDay: number;
  netSales: number;
  orders: number;
  visitsDone: number;
}

export interface DaySummary {
  date: string;
  cycleDay: number;
  cycleLength: number;
  depot: string;
  netSales: number;
  netSalesTarget: number;
  salesTrend: number[];
  orders: number;
  ordersTrend: number[];
  visitsDone: number;
  visitsPlanned: number;
  visitsTrend: number[];
  outstanding: number;
  overdue30: number;
  outstandingTrend: number[];
  cashCollected: number;
  repsOut: number;
  repsTotal: number;
  nowLabel: string;
  dayStartHour: number;
  dayEndHour: number;
  /** A day that is over: its numbers are final and nothing can be logged on it. */
  closed: boolean;
}
