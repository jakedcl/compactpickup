import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe, dsTouchMin } from "./ds-focus";

/** Primary actions. Variants: primary | secondary | ghost | danger. Sizes: sm | md | lg. */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-ds-ink !text-ds-surface border border-transparent hover:bg-ds-muted disabled:opacity-50",
  secondary:
    "bg-ds-surface !text-ds-ink border border-ds-line hover:bg-ds-surface-soft disabled:opacity-50",
  ghost:
    "bg-transparent !text-ds-ink border border-transparent hover:bg-ds-surface-soft disabled:opacity-50",
  danger:
    "bg-ds-danger !text-ds-on-accent border border-transparent hover:opacity-90 disabled:opacity-50",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-ds-chip rounded-ds-sm gap-1.5",
  md: `${dsTouchMin} px-4 text-ds-body rounded-ds-md gap-2`,
  lg: "min-h-12 px-5 text-ds-body rounded-ds-md gap-2",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  return dsCn(
    "inline-flex items-center justify-center font-ds-sans font-medium",
    dsFocusRing,
    dsMotionSafe,
    "motion-safe:duration-[var(--duration-ds-fast)]",
    "motion-safe:active:translate-y-px motion-safe:active:scale-[0.98]",
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && "w-full",
    className,
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    fullWidth = false,
    className,
    type = "button",
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClassName({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
    </button>
  );
});