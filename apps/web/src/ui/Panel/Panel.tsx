import type { ReactNode } from "react";
import { cx } from "../cx";
import s from "./Panel.module.css";

export interface PanelProps {
  title: ReactNode;
  /** Secondary line or link on the right of the header. */
  note?: ReactNode;
  /** Buttons for the header, placed before the note. */
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** The body inset, for panels whose content is not a full-bleed table. */
  padded?: boolean;
  children: ReactNode;
}

export function Panel({ title, note, actions, className, bodyClassName, padded, children }: PanelProps) {
  return (
    <section className={cx(s.panel, className)}>
      <header className={s.head}>
        <h2 className={s.title}>{title}</h2>
        {actions ? (
          <div className={s.headActions}>
            {actions}
            {note ? <span className={s.note}>{note}</span> : null}
          </div>
        ) : note ? (
          <div className={s.note}>{note}</div>
        ) : null}
      </header>
      <div className={cx(s.body, padded && s.padded, bodyClassName)}>{children}</div>
    </section>
  );
}
