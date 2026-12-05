import { delay, http, HttpResponse } from "msw";
import { exceptions, orders, receivables, routes, stock, summary } from "./data";

const latency = () => delay(180 + Math.round(Math.random() * 220));

export const handlers = [
  http.get("/api/day", async () => {
    await latency();
    return HttpResponse.json(summary);
  }),
  http.get("/api/routes", async () => {
    await latency();
    return HttpResponse.json(routes);
  }),
  http.get("/api/orders", async () => {
    await latency();
    return HttpResponse.json(orders);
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
