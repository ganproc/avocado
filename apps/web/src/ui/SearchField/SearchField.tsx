import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { cx } from "../cx";
import { IconSearch } from "../Icons";
import s from "./SearchField.module.css";

export interface SearchFieldProps {
  /** Accessible name; the visual hint lives in the placeholder. */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  /** `chrome` sits on the dark header, `surface` on the workspace ground. */
  variant?: "chrome" | "surface";
  className?: string;
}

/**
 * A search box. The field wiring and the value handling come from UI SDK; the
 * chrome, the icon and the clearing behaviour are ours.
 */
export function SearchField({
  label,
  value,
  onValueChange,
  placeholder,
  variant = "chrome",
  className,
}: SearchFieldProps) {
  return (
    <Field name="search" className={cx(s.field, s[variant], className)}>
      <FieldLabel className="visually-hidden">{label}</FieldLabel>
      <span className={s.icon} aria-hidden="true">
        <IconSearch />
      </span>
      <Input
        className={s.input}
        value={value}
        onValueChange={(next: string) => onValueChange(next)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
      />
    </Field>
  );
}
