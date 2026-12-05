import { useTranslation } from "react-i18next";
import { clock, money } from "../domain/format";
import { orderStatus } from "../domain/status";
import type { Order } from "../domain/types";
import { Pill, TBody, TD, TH, THead, TR, Table, cx } from "../ui";
import s from "./OrderBook.module.css";

export interface OrderBookProps {
  rows: Order[];
  /** The order just written, so it can be picked out of the book. */
  freshId?: string | null;
}

/** The day's orders, the same table wherever the book is shown. */
export function OrderBook({ rows, freshId }: OrderBookProps) {
  const { t } = useTranslation();

  return (
    <Table className={s.ordersTable}>
      <THead>
        <TR>
          <TH className={s.colTime}>{t("dashboard.table.time")}</TH>
          <TH className={s.colOrder}>{t("dashboard.table.order")}</TH>
          <TH className={s.colOutlet}>{t("dashboard.table.outlet")}</TH>
          <TH className={s.colRep}>{t("dashboard.table.rep")}</TH>
          <TH className={s.colRoute}>{t("dashboard.table.route")}</TH>
          <TH align="end" className={s.colLines}>
            {t("dashboard.table.lines")}
          </TH>
          <TH align="end" className={s.colValue}>
            {t("dashboard.table.value")}
          </TH>
          <TH className={s.colStatus}>{t("dashboard.table.status")}</TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((order) => {
          const face = orderStatus[order.status];
          return (
            <TR key={order.id} className={cx(order.id === freshId && s.fresh)}>
              <TD mono className={s.colTime}>
                {clock(order.placedAt)}
              </TD>
              <TD mono className={s.colOrder}>
                {order.id}
              </TD>
              <TD emphasis="strong" className={s.colOutlet}>
                {order.outlet}
              </TD>
              <TD className={s.colRep}>{order.rep}</TD>
              <TD emphasis="dim" className={s.colRoute}>
                {order.route}
              </TD>
              <TD align="end" mono className={s.colLines}>
                {order.lines}
              </TD>
              <TD align="end" mono emphasis="strong" className={s.colValue}>
                {money(order.value)}
              </TD>
              <TD className={s.colStatus}>
                <Pill tone={face.tone}>{t(face.labelKey)}</Pill>
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );
}
