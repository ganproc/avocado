import type { InputHTMLAttributes } from "react";
import { cx } from "../cx";
import { IconSearch } from "../Icons";
import s from "./SearchField.module.css";

export interface SearchFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "type"> {
  /** Read by screen readers; the visual hint lives in the placeholder. */
  label: string;
  className?: string;
}

export function SearchField({ label, className, ...rest }: SearchFieldProps) {
  return (
    <label className={cx(s.field, className)}>
      <IconSearch />
      <span className="visually-hidden">{label}</span>
      <input {...rest} type="search" className={s.input} />
    </label>
  );
}
