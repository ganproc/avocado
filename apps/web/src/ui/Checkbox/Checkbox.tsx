import { Checkbox as CheckboxRoot, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { cx } from "../cx";
import s from "./Checkbox.module.css";

export interface CheckboxProps {
  /** Visible label, and the box's accessible name. */
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Smaller supporting line under the label. */
  detail?: string;
  disabled?: boolean;
  /** Visible and focusable, but not changeable: a role the person may read and not edit. */
  readOnly?: boolean;
  /** Hides the label text and keeps it as the accessible name, for a matrix cell. */
  bare?: boolean;
  className?: string;
}

/**
 * One yes-or-no choice. The box, its keyboard handling and the form wiring
 * come from UI SDK; the skin around it is ours.
 */
export function Checkbox({ label, checked, onChange, detail, disabled, readOnly, bare, className }: CheckboxProps) {
  return (
    <label className={cx(s.row, disabled && s.disabled, bare && s.bare, className)}>
      <CheckboxRoot
        className={s.box}
        checked={checked}
        onCheckedChange={(next) => onChange(next === true)}
        disabled={disabled}
        readOnly={readOnly}
        aria-label={bare ? label : undefined}
      >
        <CheckboxIndicator className={s.mark}>
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2.5 6.2 5 8.6 9.5 3.4" />
          </svg>
        </CheckboxIndicator>
      </CheckboxRoot>
      {bare ? null : (
        <span className={s.text}>
          <span>{label}</span>
          {detail ? <span className={s.detail}>{detail}</span> : null}
        </span>
      )}
    </label>
  );
}
