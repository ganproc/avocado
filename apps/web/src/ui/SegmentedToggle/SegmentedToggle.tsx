import type { ReactNode } from "react";
import { cx } from "../cx";
import s from "./SegmentedToggle.module.css";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  /** Secondary text on the right, such as a count. */
  meta?: ReactNode;
}

export interface SegmentedToggleProps<T extends string> {
  /** Accessible name for the group. */
  label: string;
  value: T;
  options: ReadonlyArray<SegmentedOption<T>>;
  onChange: (value: T) => void;
  className?: string;
}

/** One choice out of a small set, held in place while the rest of the screen changes. */
export function SegmentedToggle<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedToggleProps<T>) {
  return (
    <div role="group" aria-label={label} className={cx(s.group, className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          className={s.option}
          onClick={() => onChange(option.value)}
        >
          <span>{option.label}</span>
          {option.meta ? <span className={s.meta}>{option.meta}</span> : null}
        </button>
      ))}
    </div>
  );
}
