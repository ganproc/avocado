import type { ReactNode } from "react";
import {
  Dialog as DialogRoot,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import { cx } from "../cx";
import s from "./Dialog.module.css";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** Actions on the last line, usually a cancel and the primary verb. */
  footer: ReactNode;
  className?: string;
}

/**
 * A window over the page for a task that needs protected focus. Focus trap,
 * Escape, outside press and the return of focus all come from UI SDK.
 */
export function Dialog({ open, onOpenChange, title, description, children, footer, className }: DialogProps) {
  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      <DialogBackdrop className={s.scrim} />
      <DialogContent className={cx(s.panel, className)}>
        <header className={s.head}>
          <DialogTitle className={s.title}>{title}</DialogTitle>
          {description ? <DialogDescription className={s.description}>{description}</DialogDescription> : null}
        </header>
        <div className={s.body}>{children}</div>
        <footer className={s.footer}>{footer}</footer>
      </DialogContent>
    </DialogRoot>
  );
}
