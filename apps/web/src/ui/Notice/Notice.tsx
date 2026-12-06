import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { cx } from "../cx";
import s from "./Notice.module.css";

export interface NoticeProps {
  children: ReactNode;
  onDismiss: () => void;
  dismissLabel: string;
  /**
   * `page` lines the strip up with the page's own text columns. `panel` insets it so it reads as a line of the
   * panel it sits in.
   */
  align?: "page" | "panel";
}

/** A quiet confirmation of something that just happened, on the page it happened to. */
export function Notice({ children, onDismiss, dismissLabel, align = "page" }: NoticeProps) {
  return (
    <div className={cx(s.notice, align === "panel" && s.panel)} role="status">
      <span className={s.text}>{children}</span>
      <Button variant="bare" size="sm" className={s.dismiss} onClick={onDismiss}>
        {dismissLabel}
      </Button>
    </div>
  );
}
