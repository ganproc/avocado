import type { ReactNode } from "react";
import { cx } from "../cx";
import type { Tone } from "../tone";
import s from "./Pill.module.css";

export interface PillProps {
  tone: Tone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

/** A short status word. It knows a tone, never a domain status: that mapping is in `domain/status.ts`. */
export function Pill({ tone, dot = false, className, children }: PillProps) {
  return (
    <span className={cx(s.pill, s[tone], className)}>
      {dot ? <span className={s.dot} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}
