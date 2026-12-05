import type { Tone } from "../ui/tone";
import type { AgingBucket, OrderStatus, OutletState, RouteState, StockState, StopStatus } from "./types";

/** How a domain status reads on screen: one colour, one translation key. */
export interface StatusFace {
  tone: Tone;
  labelKey: string;
}

export const routeStatus: Record<RouteState, StatusFace> = {
  "on-route": { tone: "active", labelKey: "status.route.on-route" },
  loading: { tone: "watch", labelKey: "status.route.loading" },
  delayed: { tone: "crit", labelKey: "status.route.delayed" },
  closed: { tone: "muted", labelKey: "status.route.closed" },
  planned: { tone: "muted", labelKey: "status.route.planned" },
};

export const orderStatus: Record<OrderStatus, StatusFace> = {
  delivered: { tone: "ok", labelKey: "status.order.delivered" },
  confirmed: { tone: "active", labelKey: "status.order.confirmed" },
  held: { tone: "crit", labelKey: "status.order.held" },
  draft: { tone: "muted", labelKey: "status.order.draft" },
};

export const stockState: Record<StockState, StatusFace> = {
  healthy: { tone: "ok", labelKey: "status.stock.healthy" },
  watch: { tone: "watch", labelKey: "status.stock.watch" },
  short: { tone: "crit", labelKey: "status.stock.short" },
};

export const stopStatus: Record<StopStatus, StatusFace> = {
  done: { tone: "ok", labelKey: "status.stop.done" },
  planned: { tone: "muted", labelKey: "status.stop.planned" },
  missed: { tone: "crit", labelKey: "status.stop.missed" },
};

export const bucketStatus: Record<AgingBucket, StatusFace> = {
  current: { tone: "muted", labelKey: "collections.buckets.current" },
  d1_15: { tone: "info", labelKey: "collections.buckets.d1_15" },
  d16_30: { tone: "watch", labelKey: "collections.buckets.d16_30" },
  d30_plus: { tone: "crit", labelKey: "collections.buckets.d30_plus" },
};

export const outletStatus: Record<OutletState, StatusFace> = {
  active: { tone: "ok", labelKey: "status.outlet.active" },
  provisional: { tone: "watch", labelKey: "status.outlet.provisional" },
  held: { tone: "crit", labelKey: "status.outlet.held" },
};
