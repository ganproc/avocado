import type { ReactNode, ThHTMLAttributes } from "react";
import { cx } from "../cx";
import s from "./Table.module.css";

type Align = "start" | "end";

export function Table({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={s.wrap}>
      <table className={cx(s.table, className)}>{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function TR({ className, children }: { className?: string; children: ReactNode }) {
  return <tr className={className}>{children}</tr>;
}

export interface THProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "className" | "children" | "align"> {
  align?: Align;
  className?: string;
  children?: ReactNode;
}

export function TH({ align = "start", className, children, scope = "col", ...rest }: THProps) {
  return (
    <th {...rest} scope={scope} className={cx(s.th, align === "end" && s.end, className)}>
      {children}
    </th>
  );
}

export interface TDProps {
  align?: Align;
  /** Tabular figures, for numbers and codes. */
  mono?: boolean;
  emphasis?: "strong" | "dim";
  className?: string;
  children?: ReactNode;
}

export function TD({ align = "start", mono = false, emphasis, className, children }: TDProps) {
  return (
    <td className={cx(s.td, mono && s.mono, emphasis && s[emphasis], align === "end" && s.end, className)}>
      {children}
    </td>
  );
}
