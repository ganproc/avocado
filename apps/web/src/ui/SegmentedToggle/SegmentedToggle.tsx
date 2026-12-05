import type { ReactNode } from "react";
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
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

/**
 * One choice out of a small set, held in place while the rest of the screen changes.
 * Behaviour (roving focus, arrow keys, the hidden radio group the form sees) comes
 * from UI SDK; every pixel of it comes from this module's stylesheet.
 */
export function SegmentedToggle<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedToggleProps<T>) {
  return (
    <SegmentedControl
      className={cx(s.group, className)}
      aria-label={label}
      orientation="vertical"
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next as T);
      }}
    >
      {options.map((option) => (
        <SegmentedControlItem key={option.value} value={option.value} className={s.option}>
          <span>{option.label}</span>
          {option.meta ? <span className={s.meta}>{option.meta}</span> : null}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
