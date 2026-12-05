import type { Tone } from "../ui/tone";
import type { OrderStatus, RouteState, StockState } from "./types";

/** How a domain status reads on screen. The only place a state is allowed to pick a colour. */
export interface StatusFace {
  tone: Tone;
  label: string;
}

export const routeStatus: Record<RouteState, StatusFace> = {
  "on-route": { tone: "active", label: "On route" },
  loading: { tone: "watch", label: "Loading" },
  delayed: { tone: "crit", label: "Delayed" },
  closed: { tone: "muted", label: "Closed" },
};

export const orderStatus: Record<OrderStatus, StatusFace> = {
  delivered: { tone: "ok", label: "Delivered" },
  confirmed: { tone: "active", label: "Confirmed" },
  held: { tone: "crit", label: "Held" },
  draft: { tone: "muted", label: "Draft" },
};

export const stockState: Record<StockState, StatusFace> = {
  healthy: { tone: "ok", label: "Healthy" },
  watch: { tone: "watch", label: "Watch" },
  short: { tone: "crit", label: "Short" },
};
