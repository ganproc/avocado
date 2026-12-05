import { delay, http, HttpResponse } from "msw";
import type { Order } from "../domain/types";
import { exceptions, orders, outlets, receivables, routes, stock, summary } from "./data";

const latency = () => delay(180 + Math.round(Math.random() * 220));

// The book lives for the tab's lifetime: an order written through the form is
// read back by every screen that asks for it, the same way the seed rows are.
let book: Order[] = [...orders];
let sequence = 429;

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

export const handlers = [
  http.get("/api/day", async () => {
    await latency();
    return HttpResponse.json(summary);
  }),
  http.get("/api/routes", async () => {
    await latency();
    return HttpResponse.json(routes);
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
