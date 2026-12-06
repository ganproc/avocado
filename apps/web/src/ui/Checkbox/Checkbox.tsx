import { Checkbox as CheckboxRoot, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { cx } from "../cx";
import s from "./Checkbox.module.css";

export interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  detail?: string;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

export function Checkbox({ label, checked, onChange, detail, disabled, readOnly, className }: CheckboxProps) {
  return (
    <label className={cx(s.row, disabled && s.disabled, className)}>
      <CheckboxRoot
        className={s.box}
        checked={checked}
        onCheckedChange={(next) => onChange(next === true)}
        disabled={disabled}
        readOnly={readOnly}
      >
        <CheckboxIndicator className={s.mark}>
          <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2.5 6.2 5 8.6 9.5 3.4" />
          </svg>
        </CheckboxIndicator>
      </CheckboxRoot>
      <span className={s.text}>
        <span>{label}</span>
        {detail ? <span className={s.detail}>{detail}</span> : null}
      </span>
    </label>
  );
}
