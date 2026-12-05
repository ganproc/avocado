import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { useDay, useOrders, useRoutes } from "../../api/queries";
import { clock, longDate, money, number } from "../../domain/format";
import { orderStatus, routeStatus } from "../../domain/status";
import type { DaySummary, Order, RouteRun } from "../../domain/types";

/** One cell, quoted the way a spreadsheet expects. */
function cell(value: string | number): string {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function row(values: Array<string | number>): string {
  return values.map(cell).join(",");
}

/**
 * The day sheet as CSV: what the depot did today, then the routes and the
 * orders behind it. A blank line separates the three blocks, which is what a
 * spreadsheet needs to read them as three tables.
 */
export function buildDaySheet({
  summary,
  routes,
  orders,
  t,
}: {
  summary: DaySummary;
  routes: RouteRun[];
  orders: Order[];
  t: TFunction;
}): string {
  const lines: string[] = [];

  lines.push(row([t("export.heading"), summary.depot]));
  lines.push(row([t("export.date"), longDate(summary.date)]));
  lines.push(row([t("export.cycle"), t("dashboard.cycleLine", { day: summary.cycleDay, length: summary.cycleLength })]));
  lines.push(row([t("export.netSales"), money(summary.netSales)]));
  lines.push(row([t("export.orders"), number(summary.orders)]));
  lines.push(row([t("export.visits"), `${number(summary.visitsDone)} / ${number(summary.visitsPlanned)}`]));
  lines.push(row([t("export.outstanding"), money(summary.outstanding)]));
  lines.push("");

  lines.push(
    row([
      t("export.routes.route"),
      t("export.routes.rep"),
      t("export.routes.van"),
      t("export.routes.state"),
      t("export.routes.planned"),
      t("export.routes.done"),
      t("export.routes.missed"),
      t("export.routes.value"),
    ]),
  );
  for (const route of routes) {
    lines.push(
      row([
        route.code,
        route.rep,
        route.van,
        t(routeStatus[route.state].labelKey),
        route.plannedVisits,
        route.completedVisits,
        route.missedVisits,
        money(route.valueToday),
      ]),
    );
  }
  lines.push("");

  lines.push(row([t("export.orderBlock"), t("export.latestOf", { count: orders.length, total: summary.orders })]));

  lines.push(
    row([
      t("export.orderLines.time"),
      t("export.orderLines.order"),
      t("export.orderLines.outlet"),
      t("export.orderLines.rep"),
      t("export.orderLines.route"),
      t("export.orderLines.lines"),
      t("export.orderLines.value"),
      t("export.orderLines.status"),
    ]),
  );
  for (const order of orders) {
    lines.push(
      row([
        clock(order.placedAt),
        order.id,
        order.outlet,
        order.rep,
        order.route,
        order.lines,
        money(order.value),
        t(orderStatus[order.status].labelKey),
      ]),
    );
  }

  return lines.join("\r\n");
}

/** Downloads the sheet for the day the board is showing. */
export function useDaySheet() {
  const { t } = useTranslation();
  const day = useDay();
  const routes = useRoutes();
  const orders = useOrders();

  const ready = Boolean(day.data && routes.data && orders.data);

  const exportSheet = () => {
    if (!day.data || !routes.data || !orders.data) return;
    const csv = buildDaySheet({ summary: day.data, routes: routes.data, orders: orders.data, t });
    // The byte order mark keeps Arabic in the sheet readable when Excel opens it.
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = t("export.filename", { date: day.data.date });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return { exportSheet, ready };
}
