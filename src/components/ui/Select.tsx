"use client";

import { useId } from "react";
import { Popover, PopoverSection } from "./Popover";
import { dsCn } from "./ds-cn";
import { dsFocusRing } from "./ds-focus";

export type SelectOption = {
  value: string;
  label: string;
};

/** Button + popover list mimicking a select (custom styling, full keyboard on options). */
export type SelectProps = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

export function Select({
  label,
  value,
  options,
  onChange,
  placeholder = "Choose…",
  className,
}: SelectProps) {
  const listId = useId();
  const current = options.find((o) => o.value === value);

  return (
    <Popover
      label={label}
      className={className}
      trigger={
        <span className="flex w-full min-w-[10rem] items-center justify-between gap-2">
          <span className={dsCn(!current && "text-ds-muted")}>
            {current?.label ?? placeholder}
          </span>
          <span aria-hidden className="text-ds-muted">
            ▾
          </span>
        </span>
      }
    >
      <PopoverSection>
        <p className="text-ds-chip font-medium text-ds-muted">{label}</p>
        <ul id={listId} role="listbox" aria-label={label} className="flex flex-col gap-0.5">
          {options.map((opt) => (
            <li key={opt.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={opt.value === value}
                className={dsCn(
                  "flex min-h-11 w-full items-center rounded-ds-sm px-2 text-left text-ds-body",
                  dsFocusRing,
                  opt.value === value
                    ? "bg-ds-accent-soft text-ds-accent"
                    : "text-ds-ink hover:bg-ds-surface-soft",
                )}
                onClick={() => onChange(opt.value)}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </PopoverSection>
    </Popover>
  );
}