import type { ChangeEvent } from "react";
import { cx } from "../cx";
import { IconChevron } from "../Icons";
import s from "./Select.module.css";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export interface SelectProps<T extends string> {
  /** Accessible name; the control shows only the current value. */
  label: string;
  value: T;
  options: ReadonlyArray<SelectOption<T>>;
  onChange: (value: T) => void;
  /** `chrome` sits on the dark header, `surface` on the workspace ground. */
  variant?: "chrome" | "surface";
  className?: string;
}

/** A native select, so keyboard, screen readers and mobile pickers all behave. */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "surface",
  className,
}: SelectProps<T>) {
  return (
    <label className={cx(s.field, s[variant], className)}>
      <span className="visually-hidden">{label}</span>
      <select
        className={s.select}
        value={value}
        onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className={s.chevron} aria-hidden="true">
        <IconChevron />
      </span>
    </label>
  );
}
