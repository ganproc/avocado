import { delay, http, HttpResponse } from "msw";
import type { Order, RouteRun, Visit } from "../domain/types";
import { exceptions, orders, outlets, receivables, routes, stock, summary } from "./data";

const latency = () => delay(180 + Math.round(Math.random() * 220));

// The book lives for the tab's lifetime: an order written through the form is
// read back by every screen that asks for it, the same way the seed rows are.
let book: Order[] = [...orders];
let sequence = 429;

// The board is a copy the depot can move: a logged visit closes its stop.
let board: RouteRun[] = routes.map((route) => ({
  ...route,
  stops: route.stops.map((stop) => ({ ...stop })),
}));
let visits: Visit[] = [];
let visitSequence = 0;

const stops = routes.flatMap((route) => route.stops.map((stop) => ({ route, stop })));

/**
 * The book keeps the depot's wall clock, the same shape as the seed rows
 * (`2026-12-05T09:12:00`). A UTC stamp would print two hours early in Cairo.
 */
function wallClock(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return (
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}` +
    `T${pad(now.getHours())}:${pad(now.getMinutes())}:00`
  );
}

/** A trend's last point is today, so it moves with the number above it. */
function withToday(trend: number[], today: number): number[] {
  return [...trend.slice(0, -1), today];
}

export const handlers = [
  http.get("/api/day", async () => {
    await latency();
    // An order written today, from the form or from a visit, is a sale today:
    // the ledger, the board and the book read the same numbers.
    const written = book.slice(orders.length);
    const netSales = summary.netSales + written.reduce((total, order) => total + order.value, 0);
    const ordersToday = summary.orders + written.length;
    const visitsDone = summary.visitsDone + visits.length;
    return HttpResponse.json({
      ...summary,
      netSales,
      salesTrend: withToday(summary.salesTrend, netSales),
      orders: ordersToday,
      ordersTrend: withToday(summary.ordersTrend, ordersToday),
      visitsDone,
      visitsTrend: withToday(summary.visitsTrend, visitsDone),
    });
  }),
  http.get("/api/routes", async () => {
    await latency();
    return HttpResponse.json(board);
  }),
  http.get("/api/outlets", async () => {
    await latency();
    return HttpResponse.json(outlets);
  }),
  http.get("/api/orders", async () => {
    await latency();
    return HttpResponse.json(book);
  }),
  http.post("/api/orders", async ({ request }) => {
    await latency();
    const body = (await request.json()) as Record<string, unknown>;
    const outlet = typeof body.outlet === "string" ? body.outlet.trim() : "";
    const rep = typeof body.rep === "string" ? body.rep.trim() : "";
    const lines = Number(body.lines);
    const value = Number(body.value);

    if (!outlet || !rep || !Number.isInteger(lines) || lines < 1 || !Number.isFinite(value) || value <= 0) {
      return HttpResponse.json({ message: "Order is incomplete" }, { status: 400 });
    }

    const match = stops.find((entry) => entry.stop.outlet === outlet);
    sequence += 1;
    const order: Order = {
      id: `SO-2412-0${sequence}`,
      placedAt: wallClock(new Date()),
      outlet,
      channel: match?.stop.channel ?? "Supermarket",
      rep,
      route: match?.route.code ?? routes[0].code,
      lines,
      value: Math.round(value),
      status: "draft",
    };
    book = [...book, order];
    return HttpResponse.json(order, { status: 201 });
  }),
  http.post("/api/visits", async ({ request }) => {
    await latency();
    const body = (await request.json()) as Record<string, unknown>;
    const stopId = typeof body.stopId === "string" ? body.stopId : "";
    const outcome = body.outcome === "order" ? "order" : body.outcome === "no-order" ? "no-order" : null;
    const value = Number(body.value);

    if (!outcome) return HttpResponse.json({ message: "Say how the visit went" }, { status: 400 });
    if (outcome === "order" && (!Number.isFinite(value) || value <= 0)) {
      return HttpResponse.json({ message: "An order needs a value" }, { status: 400 });
    }

    const route = board.find((entry) => entry.stops.some((stop) => stop.id === stopId));
    const stop = route?.stops.find((entry) => entry.id === stopId);
    if (!route || !stop) return HttpResponse.json({ message: "Unknown stop" }, { status: 404 });
    if (stop.status === "done") return HttpResponse.json({ message: "That stop is already logged" }, { status: 409 });

    stop.status = "done";
    if (outcome === "order") {
      stop.orderValue = Math.round(value);
      route.valueToday += Math.round(value);
      sequence += 1;
      book = [
        ...book,
        {
          id: `SO-2412-0${sequence}`,
          placedAt: wallClock(new Date()),
          outlet: stop.outlet,
          channel: stop.channel,
          rep: route.rep,
          route: route.code,
          lines: 1,
          value: Math.round(value),
          status: "draft",
        },
      ];
    }
    route.completedVisits += 1;

    visitSequence += 1;
    const visit: Visit = {
      id: `VS-${1000 + visitSequence}`,
      stopId,
      outlet: stop.outlet,
      outcome,
      value: outcome === "order" ? Math.round(value) : null,
      note: typeof body.note === "string" ? body.note.trim() : "",
      at: wallClock(new Date()),
    };
    visits = [...visits, visit];
    return HttpResponse.json(visit, { status: 201 });
  }),
  http.get("/api/stock", async () => {
    await latency();
    return HttpResponse.json(stock);
  }),
  http.get("/api/receivables", async () => {
    await latency();
    return HttpResponse.json(receivables);
  }),
  http.get("/api/exceptions", async () => {
    await latency();
    return HttpResponse.json(exceptions);
  }),
];
