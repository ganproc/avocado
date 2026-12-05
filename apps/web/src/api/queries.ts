import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  DaySummary,
  Visit,
  ExceptionItem,
  Order,
  Outlet,
  Receivable,
  RouteRun,
  StockRow,
} from "../domain/types";
import { getJson, postJson } from "./client";

export const dayQuery = {
  queryKey: ["day"],
  queryFn: () => getJson<DaySummary>("/api/day"),
};

export const routesQuery = {
  queryKey: ["routes"],
  queryFn: () => getJson<RouteRun[]>("/api/routes"),
};

export const ordersQuery = {
  queryKey: ["orders"],
  queryFn: () => getJson<Order[]>("/api/orders"),
  // The book is a chronological list, so it reads by time however the rows
  // arrive: an order written now belongs among the rows it was placed with,
  // not at the bottom.
  select: (rows: Order[]) => [...rows].sort((a, b) => a.placedAt.localeCompare(b.placedAt)),
};

export const outletsQuery = {
  queryKey: ["outlets"],
  queryFn: () => getJson<Outlet[]>("/api/outlets"),
};

export const stockQuery = {
  queryKey: ["stock"],
  queryFn: () => getJson<StockRow[]>("/api/stock"),
};

export const receivablesQuery = {
  queryKey: ["receivables"],
  queryFn: () => getJson<Receivable[]>("/api/receivables"),
};

export const exceptionsQuery = {
  queryKey: ["exceptions"],
  queryFn: () => getJson<ExceptionItem[]>("/api/exceptions"),
};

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
  return useQuery(dayQuery);
}

export function useRoutes() {
  return useQuery(routesQuery);
}

export function useOrders() {
  return useQuery(ordersQuery);
}

export function useOutlets() {
  return useQuery(outletsQuery);
}

export function useStock() {
  return useQuery(stockQuery);
}

export function useReceivables() {
  return useQuery(receivablesQuery);
}

export function useExceptions() {
  return useQuery(exceptionsQuery);
}
