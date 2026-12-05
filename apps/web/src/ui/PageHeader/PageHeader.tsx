import type { ReactNode } from "react";
import s from "./PageHeader.module.css";

export interface PageHeaderProps {
  title: ReactNode;
  /** One line of context under the title. */
  meta?: ReactNode;
  /** The screen's primary actions, right-aligned on wide screens. */
  actions?: ReactNode;
}

export function PageHeader({ title, meta, actions }: PageHeaderProps) {
  return (
    <div className={s.head}>
      <div>
        <h1 className={s.title}>{title}</h1>
        {meta ? <p className={s.meta}>{meta}</p> : null}
      </div>
      {actions ? <div className={s.actions}>{actions}</div> : null}
    </div>
  );
}
