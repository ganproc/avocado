import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import s from "./Notice.module.css";

export interface NoticeProps {
  children: ReactNode;
  onDismiss: () => void;
  dismissLabel: string;
}

/** A quiet confirmation of something that just happened, on the page it happened to. */
export function Notice({ children, onDismiss, dismissLabel }: NoticeProps) {
  return (
    <div className={s.notice} role="status">
      <span className={s.text}>{children}</span>
      <Button variant="bare" size="sm" className={s.dismiss} onClick={onDismiss}>
        {dismissLabel}
      </Button>
    </div>
  );
}
