import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { cx } from "../cx";
import s from "./TextField.module.css";

export interface TextFieldProps {
  /** Visible label, and the field's accessible name. */
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  /** Marks the field required for assistive technology without a visible asterisk. */
  required?: boolean;
  placeholder?: string;
  hint?: string;
  /** Shown in place of the hint, announced when it appears. */
  error?: string;
  inputMode?: "text" | "numeric" | "decimal";
  /** A unit that sits inside the field, such as a currency code. */
  suffix?: string;
  autoFocus?: boolean;
  className?: string;
}

/**
 * A labelled text input. Field wiring (label to control, invalid state) comes
 * from UI SDK; the chrome and the error line are ours.
 */
export function TextField({
  label,
  name,
  value,
  onChange,
  required = false,
  placeholder,
  hint,
  error,
  inputMode = "text",
  suffix,
  autoFocus,
  className,
}: TextFieldProps) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;

  return (
    <Field name={name} invalid={Boolean(error)} className={cx(s.field, className)}>
      <FieldLabel className={s.label}>{label}</FieldLabel>
      <div className={cx(s.control, error && s.controlInvalid)}>
        <Input
          className={s.input}
          value={value}
          onValueChange={(next: string) => onChange(next)}
          placeholder={placeholder}
          inputMode={inputMode}
          autoComplete="off"
          autoFocus={autoFocus}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {suffix ? <span className={s.suffix}>{suffix}</span> : null}
      </div>
      {error ? (
        <p className={s.error} id={`${name}-error`} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className={s.hint} id={`${name}-hint`}>
          {hint}
        </p>
      ) : null}
    </Field>
  );
}
