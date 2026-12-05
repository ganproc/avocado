import type { ReactNode } from "react";
import { delta } from "../../domain/format";
import { cx } from "../cx";
import s from "./MetricLedger.module.css";

/** The four-figure band at the top of a screen. */
export function MetricLedger({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className={s.ledger} aria-label={label}>
      {children}
    </section>
  );
}

export interface MetricCellProps {
  label: ReactNode;
  /** Small line on the right of the label, such as "of target". */
  note?: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  /** The line under the value, left side. */
  foot?: ReactNode;
  /** The sparkline that sits at the end of the foot line. */
  chart?: ReactNode;
}

export function MetricCell({ label, note, value, unit, foot, chart }: MetricCellProps) {
  return (
    <div className={s.cell}>
      <div className={s.label}>
        <span>{label}</span>
        <span>{note}</span>
      </div>
      <div className={s.value}>
        {value}
        {unit ? <span className={s.unit}>{unit}</span> : null}
      </div>
      <div className={s.foot}>
        <span>{foot}</span>
        {chart}
      </div>
    </div>
  );
}

/** Change against the same time yesterday. */
export function Delta({ value }: { value: number }) {
  const tone = value > 0.05 ? s.up : value < -0.05 ? s.down : s.flat;
  return <span className={cx(s.delta, tone)}>{delta(value)}</span>;
}
