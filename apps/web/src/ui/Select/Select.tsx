import {
  SelectContent,
  SelectItem,
  SelectItemText,
  Select as SelectRoot,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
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

/**
 * One value out of a short list. The popup, its keyboard handling and the
 * type-to-match on the trigger come from UI SDK; the chrome around it is ours.
 */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "surface",
  className,
}: SelectProps<T>) {
  return (
    <div className={cx(s.field, s[variant], className)}>
      <SelectRoot<T>
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next as T);
        }}
        items={options.map((option) => ({ value: option.value, label: option.label }))}
      >
        <SelectTrigger className={s.trigger} aria-label={label}>
          <SelectValue />
          <span className={s.chevron} aria-hidden="true">
            <IconChevron />
          </span>
        </SelectTrigger>
        <SelectContent className={s.popup} sideOffset={6}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className={s.item}>
              <SelectItemText>{option.label}</SelectItemText>
            </SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>
    </div>
  );
}
