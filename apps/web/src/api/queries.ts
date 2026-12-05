import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  DayRef,
  DaySummary,
  Visit,
  ExceptionItem,
  Order,
  Outlet,
  Receivable,
  RouteRun,
  StockRow,
} from "../domain/types";
import { useSelectedDay } from "../app/DayContext";
import { getJson, postJson } from "./client";

const withDay = (path: string, date: string) => `${path}?day=${date}`;

export const daysQuery = {
  queryKey: ["days"],
  queryFn: () => getJson<{ days: DayRef[]; today: string }>("/api/days"),
};

/** Every read takes the day, so two days can never be shown as one. */
export const dayQuery = (date: string) => ({
  queryKey: ["day", date],
  queryFn: () => getJson<DaySummary>(withDay("/api/day", date)),
});

export const routesQuery = (date: string) => ({
  queryKey: ["routes", date],
  queryFn: () => getJson<RouteRun[]>(withDay("/api/routes", date)),
});

export const ordersQuery = (date: string) => ({
  queryKey: ["orders", date],
  queryFn: () => getJson<Order[]>(withDay("/api/orders", date)),
  // The book is a chronological list, so it reads by time however the rows
  // arrive: an order written now belongs among the rows it was placed with,
  // not at the bottom.
  select: (rows: Order[]) => [...rows].sort((a, b) => a.placedAt.localeCompare(b.placedAt)),
});

export const outletsQuery = (date: string) => ({
  queryKey: ["outlets", date],
  queryFn: () => getJson<Outlet[]>(withDay("/api/outlets", date)),
});

export const stockQuery = (date: string) => ({
  queryKey: ["stock", date],
  queryFn: () => getJson<StockRow[]>(withDay("/api/stock", date)),
});

export const receivablesQuery = (date: string) => ({
  queryKey: ["receivables", date],
  queryFn: () => getJson<Receivable[]>(withDay("/api/receivables", date)),
});

export const exceptionsQuery = (date: string) => ({
  queryKey: ["exceptions", date],
  queryFn: () => getJson<ExceptionItem[]>(withDay("/api/exceptions", date)),
});

/** What the new-order form sends; the server owns the id, the time and the status. */
export interface NewOrderInput {
  outlet: string;
  rep: string;
  lines: number;
  value: number;
}

export function useCreateOrder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: NewOrderInput) => postJson<Order>("/api/orders", input),
    onSuccess: (order) => {
      client.setQueryData<Order[]>(["orders"], (rows) => (rows ? [...rows, order] : [order]));
      void client.invalidateQueries({ queryKey: ["orders"] });
      // An order taken is a day's sale: the ledger has to read the same number.
      void client.invalidateQueries({ queryKey: ["day"] });
      void client.invalidateQueries({ queryKey: ["routes"] });
    },
  });
}

export interface LogVisitInput {
  stopId: string;
  outcome: "order" | "no-order";
  value?: number;
  note?: string;
}

export function useLogVisit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: LogVisitInput) => postJson<Visit>("/api/visits", input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["routes"] });
      void client.invalidateQueries({ queryKey: ["day"] });
      void client.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useDay() {
  const { date } = useSelectedDay();
  return useQuery(dayQuery(date));
}

export function useRoutes() {
  const { date } = useSelectedDay();
  return useQuery(routesQuery(date));
}

export function useOrders() {
  const { date } = useSelectedDay();
  return useQuery(ordersQuery(date));
}

export function useOutlets() {
  const { date } = useSelectedDay();
  return useQuery(outletsQuery(date));
}

export function useStock() {
  const { date } = useSelectedDay();
  return useQuery(stockQuery(date));
}

export function useReceivables() {
  const { date } = useSelectedDay();
  return useQuery(receivablesQuery(date));
}

export function useExceptions() {
  const { date } = useSelectedDay();
  return useQuery(exceptionsQuery(date));
}
