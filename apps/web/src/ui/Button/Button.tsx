import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { Button as SdkButton, type ButtonActionDetails } from "@ui-sdk/react/button";
import { Link } from "react-router-dom";
import { cx } from "../cx";
import s from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "bare";
export type ButtonSize = "md" | "sm";

interface ButtonOwnProps {
  /** Visual weight. `bare` carries no skin, for controls that own their own look. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  /** Shows a spinner, sets aria-busy and blocks the click. */
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
}

type ButtonElementProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children" | "onClick"> & {
  /** The SDK reports how the press happened, so a handler can tell a person from an agent. */
  onClick?: (event: MouseEvent<HTMLElement>, details: ButtonActionDetails) => unknown;
};

export type ButtonProps = ButtonOwnProps & ButtonElementProps & { ref?: Ref<HTMLButtonElement> };

export function Button({
  variant = "secondary",
  size = "md",
  iconLeft,
  iconRight,
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  type = "button",
  ref,
  ...rest
}: ButtonProps) {
  return (
    <SdkButton
      {...rest}
      ref={ref}
      type={type}
      className={cx(s.button, s[variant], s[size], fullWidth && s.fullWidth, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? <span className={s.spinner} aria-hidden="true" /> : iconLeft}
      {children}
      {iconRight}
    </SdkButton>
  );
}

type LinkElementProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children" | "href">;

export type ButtonLinkProps = ButtonOwnProps & LinkElementProps & { to: string };

/** A router link wearing button clothes. Same skin, correct semantics for navigation. */
export function ButtonLink({
  variant = "secondary",
  size = "md",
  iconLeft,
  iconRight,
  fullWidth = false,
  className,
  children,
  to,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link {...rest} to={to} className={cx(s.button, s[variant], s[size], fullWidth && s.fullWidth, className)}>
      {iconLeft}
      {children}
      {iconRight}
    </Link>
  );
}
