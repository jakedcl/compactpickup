import type { ButtonHTMLAttributes, ReactNode } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe, dsTouchMin } from "./ds-focus";

/** Icon-only control; pass aria-label (required when children are decorative). */
export type IconButtonVariant = "default" | "ghost" | "accent";

const variantClasses: Record<IconButtonVariant, string> = {
  default:
    "bg-ds-surface !text-ds-ink border border-ds-line hover:bg-ds-surface-soft",
  ghost: "bg-transparent !text-ds-ink border border-transparent hover:bg-ds-surface-soft",
  accent:
    "bg-ds-accent !text-ds-on-accent border border-transparent hover:opacity-90",
};

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: IconButtonVariant;
  label: string;
  children: ReactNode;
};

export function IconButton({
  variant = "default",
  label,
  className,
  type = "button",
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={dsCn(
        "inline-flex shrink-0 items-center justify-center rounded-ds-md",
        dsTouchMin,
        dsFocusRing,
        dsMotionSafe,
        variantClasses[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}