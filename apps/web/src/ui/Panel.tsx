import type { ReactNode } from "react";

interface PanelProps {
  title: string;
  note?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Panel({ title, note, children, className, bodyClassName }: PanelProps) {
  return (
    <section className={className ? `panel ${className}` : "panel"}>
      <header className="panel__head">
        <h2 className="panel__title">{title}</h2>
        {note ? <div className="panel__note">{note}</div> : null}
      </header>
      <div className={bodyClassName ? `panel__body ${bodyClassName}` : "panel__body"}>{children}</div>
    </section>
  );
}
