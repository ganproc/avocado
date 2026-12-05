import { useQuery } from "@tanstack/react-query";
import type {
  DaySummary,
  ExceptionItem,
  Order,
  Receivable,
  RouteRun,
  StockRow,
} from "../domain/types";
import { getJson } from "./client";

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

export function useDay() {
  return useQuery(dayQuery);
}

export function useRoutes() {
  return useQuery(routesQuery);
}

export function useOrders() {
  return useQuery(ordersQuery);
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
