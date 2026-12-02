import type { InputHTMLAttributes, ReactNode } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe } from "./ds-focus";

/** Labelled text field with hint and error text. */
export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  label: string;
  hint?: string;
  error?: string;
  inputClassName?: string;
  endAdornment?: ReactNode;
};

export function Field({
  label,
  hint,
  error,
  id,
  className,
  inputClassName,
  endAdornment,
  required,
  ...inputProps
}: FieldProps) {
  const inputId = id ?? `ds-field-${label.replace(/\s+/g, "-").toLowerCase()}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={dsCn("flex flex-col gap-1.5 font-ds-sans", className)}>
      <label htmlFor={inputId} className="text-ds-chip font-medium text-ds-ink">
        {label}
        {required ? (
          <span className="text-ds-danger" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </label>
      <div className="relative flex items-center">
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={dsCn(
            "min-h-11 w-full rounded-ds-md border bg-ds-surface px-3 font-ds-sans text-ds-body text-ds-ink",
            "border-ds-line placeholder:text-ds-muted",
            dsFocusRing,
            dsMotionSafe,
            error && "border-ds-danger",
            endAdornment ? "pr-11" : undefined,
            inputClassName,
          )}
          {...inputProps}
        />
        {endAdornment ? (
          <div className="pointer-events-none absolute right-3 text-ds-muted">
            {endAdornment}
          </div>
        ) : null}
      </div>
      {hint ? (
        <p id={hintId} className="text-ds-meta text-ds-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-ds-meta text-ds-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}