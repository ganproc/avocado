import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import s from "./ErrorNote.module.css";

export interface ErrorNoteProps {
  children: ReactNode;
  onRetry: () => void;
  retryLabel?: string;
}

/** A failed read, with the one action that can fix it. */
export function ErrorNote({ children, onRetry, retryLabel = "Try again" }: ErrorNoteProps) {
  return (
    <div className={s.note} role="status">
      <span>{children}</span>
      <Button size="sm" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  );
}
