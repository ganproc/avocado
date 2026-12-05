import type { ReactNode } from "react";
import s from "./EmptyState.module.css";

export interface EmptyStateProps {
  title: string;
  /** What this screen will do, in one paragraph. */
  children: ReactNode;
  /** The concrete capabilities, as a short list. */
  items?: string[];
  action?: ReactNode;
}

export function EmptyState({ title, children, items, action }: EmptyStateProps) {
  return (
    <div className={s.empty}>
      <h2 className={s.title}>{title}</h2>
      <p className={s.body}>{children}</p>
      {items ? (
        <ul className={s.list}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {action}
    </div>
  );
}
