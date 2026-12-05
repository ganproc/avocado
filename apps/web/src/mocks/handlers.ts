import { delay, http, HttpResponse } from "msw";
import type { Order, RouteRun, Visit } from "../domain/types";
import { DAYS, TODAY, orders, outlets, receivables, routes, stock, summary } from "./data";
import { dayBundle, isKnownDay } from "./dayData";
import { accessHandlers, authorize } from "./access";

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

// What the depot writes today: new accounts, money in, stock in. A past day is
// a closed sheet and takes none of it.
let outletRows = [...outlets];
let ledgerRows = [...receivables];
let shelf = [...stock];
let cashIn = 0;
let outletSequence = 900;
let paymentSequence = 0;
let receiptSequence = 0;
let countLog: Array<{ reason: string; counts: number; at: string }> = [];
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

/** The live numbers today, with the orders written so far folded in. */
function liveBundle() {
  const written = book.slice(orders.length);
  const netSales = summary.netSales + written.reduce((total, order) => total + order.value, 0);
  const ordersToday = summary.orders + written.length;
  const visitsDone = summary.visitsDone + visits.length;
  return {
    summary: {
      ...summary,
      netSales,
      salesTrend: withToday(summary.salesTrend, netSales),
      cashCollected: summary.cashCollected + cashIn,
      outstanding: summary.outstanding - cashIn,
      outstandingTrend: withToday(summary.outstandingTrend, summary.outstanding - cashIn),
      orders: ordersToday,
      ordersTrend: withToday(summary.ordersTrend, ordersToday),
      visitsDone,
      // The plan is whatever the board holds: a route added today adds its stops.
      visitsPlanned: board.reduce((total, route) => total + route.plannedVisits, 0),
      visitsTrend: withToday(summary.visitsTrend, visitsDone),
    },
    routes: board,
    orders: book,
  };
}

function bundleFor(day: string) {
  return dayBundle(day, liveBundle());
}

/** Which day the caller is reading: an unknown day falls back to today. */
function requestedDay(request: Request): string {
  const day = new URL(request.url).searchParams.get("day") ?? TODAY;
  return isKnownDay(day) ? day : TODAY;
}

export const handlers = [
  ...accessHandlers,
  http.get("/api/days", async ({ request }) => {
    const denied = authorize(request);
    if (denied) return denied;
    await latency();
    return HttpResponse.json({ days: DAYS, today: TODAY });
  }),
  http.get("/api/day", async ({ request }) => {
    const denied = authorize(request, "dashboard:view");
    if (denied) return denied;
    await latency();
    return HttpResponse.json(bundleFor(requestedDay(request)).summary);
  }),
  http.get("/api/routes", async ({ request }) => {
    const denied = authorize(request, "routes:view");
    if (denied) return denied;
    await latency();
    const day = requestedDay(request);
    return HttpResponse.json(bundleFor(day).routes);
  }),
  http.get("/api/outlets", async ({ request }) => {
    const denied = authorize(request, "outlets:view");
    if (denied) return denied;
    await latency();
    const day = requestedDay(request);
    if (day === TODAY) return HttpResponse.json(outletRows);
    // One outlet carries one balance: the day's ledger decides it, the same
    // numbers Collections reads.
    const ledger = new Map(bundleFor(day).receivables.map((row) => [row.outlet, row.balance]));
    return HttpResponse.json(outletRows.map((row) => (ledger.has(row.name) ? { ...row, balance: ledger.get(row.name) as number } : row)));
  }),
  http.get("/api/orders", async ({ request }) => {
    const denied = authorize(request, "orders:view");
    if (denied) return denied;
    await latency();
    const day = requestedDay(request);
    return HttpResponse.json(bundleFor(day).orders);
  }),
  http.post("/api/orders", async ({ request }) => {
    const denied = authorize(request, "orders:create");
    if (denied) return denied;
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
    const denied = authorize(request, "visits:record");
    if (denied) return denied;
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
  http.get("/api/stock", async ({ request }) => {
    const denied = authorize(request, "inventory:view");
    if (denied) return denied;
    await latency();
    const day = requestedDay(request);
    return HttpResponse.json(day === TODAY ? shelf : bundleFor(day).stock);
  }),
  http.get("/api/receivables", async ({ request }) => {
    const denied = authorize(request, "collections:view");
    if (denied) return denied;
    await latency();
    const day = requestedDay(request);
    return HttpResponse.json(day === TODAY ? ledgerRows : bundleFor(day).receivables);
  }),
  http.post("/api/outlets", async ({ request }) => {
    const denied = authorize(request, "outlets:create");
    if (denied) return denied;
    await latency();
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim();
    const channel = String(body.channel ?? "").trim();
    const area = String(body.area ?? "").trim();
    const creditLimit = Number(body.creditLimit);

    if (!name || !channel || !area) return HttpResponse.json({ message: "Name, channel and area are needed" }, { status: 400 });
    if (outletRows.some((row) => row.name.toLowerCase() === name.toLowerCase())) {
      return HttpResponse.json({ message: "That outlet is already on the book" }, { status: 409 });
    }
    if (!Number.isFinite(creditLimit) || creditLimit <= 0) {
      return HttpResponse.json({ message: "A credit limit is needed" }, { status: 400 });
    }

    const route = routes.find((entry) => entry.code === String(body.route ?? "")) ?? routes[0];
    outletSequence += 1;
    const outlet = {
      ...outlets[0],
      id: `OT-${outletSequence}`,
      name,
      channel,
      area,
      route: route.code,
      rep: route.rep,
      creditLimit: Math.round(creditLimit),
      balance: 0,
      lastVisit: TODAY,
    };
    outletRows = [outlet, ...outletRows];
    return HttpResponse.json(outlet, { status: 201 });
  }),
  http.post("/api/routes/plan", async ({ request }) => {
    const denied = authorize(request, "routes:plan");
    if (denied) return denied;
    await latency();
    const body = (await request.json()) as Record<string, unknown>;
    const area = String(body.area ?? "").trim();
    const names = Array.isArray(body.outlets) ? (body.outlets as unknown[]).map((name) => String(name)) : [];

    if (!area) return HttpResponse.json({ message: "A plan needs an area" }, { status: 400 });
    if (names.length === 0) return HttpResponse.json({ message: "A plan needs at least one stop" }, { status: 400 });

    const onPlan = new Set(board.flatMap((route) => route.stops.map((stop) => stop.outlet)));
    const picked = names.filter((name) => !onPlan.has(name));
    if (picked.length !== names.length) {
      return HttpResponse.json({ message: "One of those outlets is already on a route today" }, { status: 409 });
    }
    const known = picked.filter((name) => outletRows.some((row) => row.name === name));
    if (known.length !== picked.length) return HttpResponse.json({ message: "Unknown outlet" }, { status: 404 });

    const next = board.length + 1;
    const code = `R-${String(next).padStart(2, "0")}`;
    const stops = picked.map((name, index) => {
      const outlet = outletRows.find((row) => row.name === name);
      const minutes = 8 * 60 + index * 30;
      const at = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
      return {
        id: `${code}-${String(index + 1).padStart(2, "0")}`,
        outlet: name,
        channel: outlet?.channel ?? "Supermarket",
        at: `${TODAY}T${at}:00`,
        minutes: 30,
        status: "planned" as const,
        orderValue: null,
      };
    });

    const route = {
      id: code,
      code,
      rep: "Unassigned",
      van: "—",
      state: "planned" as const,
      plannedVisits: stops.length,
      completedVisits: 0,
      missedVisits: 0,
      valueToday: 0,
      stops,
    };
    board = [...board, route];
    return HttpResponse.json(route, { status: 201 });
  }),
  http.post("/api/stock/count", async ({ request }) => {
    const denied = authorize(request, "stock:count");
    if (denied) return denied;
    await latency();
    const body = (await request.json()) as Record<string, unknown>;
    const reason = String(body.reason ?? "").trim();
    const counts = Array.isArray(body.counts) ? body.counts : [];

    if (!reason) return HttpResponse.json({ message: "A count needs a reason" }, { status: 400 });
    if (counts.length === 0) return HttpResponse.json({ message: "A count needs at least one SKU" }, { status: 400 });

    const next = [...shelf];
    for (const raw of counts) {
      const entry = raw as Record<string, unknown>;
      const sku = String(entry.sku ?? "");
      const counted = Number(entry.counted);
      const row = next.find((item) => item.sku === sku);
      if (!row) return HttpResponse.json({ message: "Unknown SKU" }, { status: 404 });
      if (!Number.isInteger(counted) || counted < 0) {
        return HttpResponse.json({ message: "A count cannot be negative" }, { status: 400 });
      }
      const coverDays = Math.round((counted / Math.max(1, row.dailyRate)) * 10) / 10;
      const state = coverDays < 4 ? ("short" as const) : coverDays < 7 ? ("watch" as const) : ("healthy" as const);
      next[next.indexOf(row)] = { ...row, onHand: counted, coverDays, state };
    }
    shelf = next;
    countLog = [{ reason, counts: counts.length, at: wallClock(new Date()) }, ...countLog];
    return HttpResponse.json({ adjusted: counts.length, reason }, { status: 201 });
  }),
  http.post("/api/outlets/import", async ({ request }) => {
    const denied = authorize(request, "outlets:import");
    if (denied) return denied;
    await latency();
    const body = (await request.json()) as { rows?: unknown };
    const rows = Array.isArray(body.rows) ? body.rows : [];
    let added = 0;
    const refused: Array<{ row: number; reason: string }> = [];

    rows.forEach((raw, index) => {
      const row = raw as Record<string, unknown>;
      const at = index + 1;
      const name = String(row.name ?? "").trim();
      const channel = String(row.channel ?? "").trim();
      const area = String(row.area ?? "").trim();
      const creditLimit = Number(row.creditLimit);
      const route = routes.find((entry) => entry.code === String(row.route ?? ""));
      if (!name || !channel || !area) {
        refused.push({ row: at, reason: "blank" });
        return;
      }
      if (!Number.isFinite(creditLimit) || creditLimit <= 0) {
        refused.push({ row: at, reason: "limit" });
        return;
      }
      if (!route) {
        refused.push({ row: at, reason: "route" });
        return;
      }
      if (outletRows.some((entry) => entry.name.toLowerCase() === name.toLowerCase())) {
        refused.push({ row: at, reason: "duplicate" });
        return;
      }
      outletSequence += 1;
      outletRows = [
        { ...outlets[0], id: `OT-${outletSequence}`, name, channel, area, route: route.code, rep: route.rep, creditLimit: Math.round(creditLimit), balance: 0, lastVisit: TODAY },
        ...outletRows,
      ];
      added += 1;
    });

    return HttpResponse.json({ added, refused }, { status: 201 });
  }),
  http.post("/api/payments", async ({ request }) => {
    const denied = authorize(request, "payments:record");
    if (denied) return denied;
    await latency();
    const body = (await request.json()) as Record<string, unknown>;
    const outlet = String(body.outlet ?? "").trim();
    const amount = Math.round(Number(body.amount));
    const method = String(body.method ?? "cash");

    const account = ledgerRows.find((row) => row.outlet === outlet);
    if (!account) return HttpResponse.json({ message: "That outlet has no open balance" }, { status: 404 });
    if (!Number.isFinite(amount) || amount <= 0) return HttpResponse.json({ message: "A payment needs an amount" }, { status: 400 });
    if (amount > account.balance) return HttpResponse.json({ message: "That is more than the balance" }, { status: 400 });

    const balance = account.balance - amount;
    const bucket = balance === 0 ? "current" : account.bucket;
    ledgerRows = ledgerRows.map((row) => (row.outlet === outlet ? { ...row, balance, bucket, held: balance === 0 ? false : row.held } : row));
    outletRows = outletRows.map((row) => (row.name === outlet ? { ...row, balance: Math.max(0, row.balance - amount) } : row));
    cashIn += amount;
    paymentSequence += 1;
    return HttpResponse.json(
      { id: `PM-${2000 + paymentSequence}`, outlet, amount, method, balance, at: wallClock(new Date()) },
      { status: 201 },
    );
  }),
  http.post("/api/receipts", async ({ request }) => {
    const denied = authorize(request, "stock:receive");
    if (denied) return denied;
    await latency();
    const body = (await request.json()) as Record<string, unknown>;
    const sku = String(body.sku ?? "");
    const quantity = Math.round(Number(body.quantity));

    const row = shelf.find((entry) => entry.sku === sku);
    if (!row) return HttpResponse.json({ message: "Unknown SKU" }, { status: 404 });
    if (!Number.isFinite(quantity) || quantity <= 0) return HttpResponse.json({ message: "A receipt needs a quantity" }, { status: 400 });

    const onHand = row.onHand + quantity;
    const coverDays = Math.round((onHand / Math.max(1, row.dailyRate)) * 10) / 10;
    const state = coverDays < 4 ? ("short" as const) : coverDays < 7 ? ("watch" as const) : ("healthy" as const);
    const updated = { ...row, onHand, coverDays, state };
    shelf = shelf.map((entry) => (entry.sku === sku ? updated : entry));
    receiptSequence += 1;
    return HttpResponse.json({ id: `GR-${3000 + receiptSequence}`, ...updated }, { status: 201 });
  }),
  http.get("/api/exceptions", async ({ request }) => {
    const denied = authorize(request, "dashboard:view");
    if (denied) return denied;
    await latency();
    return HttpResponse.json(bundleFor(requestedDay(request)).exceptions);
  }),
];
