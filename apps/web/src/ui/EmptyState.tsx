import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  children: ReactNode;
  items?: string[];
  action?: ReactNode;
}

export function EmptyState({ title, children, items, action }: EmptyStateProps) {
  return (
    <div className="empty">
      <h2 className="empty__title">{title}</h2>
      <p className="empty__body">{children}</p>
      {items ? (
        <ul className="empty__list">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {action}
    </div>
  );
}
