"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe } from "./ds-focus";

/** Anchored floating panel (filters, menus). Toggle with the trigger button. */
export type PopoverProps = {
  label: string;
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
  panelClassName?: string;
};

export function Popover({
  label,
  trigger,
  children,
  align = "start",
  className,
  panelClassName,
}: PopoverProps) {
  const id = useId();
  const panelId = `${id}-panel`;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={dsCn("relative inline-block font-ds-sans", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        className={dsCn(
          "inline-flex min-h-11 items-center gap-2 rounded-ds-md border border-ds-line bg-ds-surface px-3 text-ds-body text-ds-ink",
          dsFocusRing,
          dsMotionSafe,
        )}
        onClick={() => setOpen((v) => !v)}
      >
        {trigger}
        <span className="sr-only">{label}</span>
      </button>
      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label={label}
          className={dsCn(
            "ds-popover-panel absolute z-[var(--z-ds-dropdown)] mt-2 min-w-48 rounded-ds-md border border-ds-line bg-ds-surface p-3 shadow-ds-pop motion-reduce:transition-none",
            align === "end" ? "right-0" : "left-0",
            panelClassName,
          )}
          data-state="open"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export type PopoverSectionProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function PopoverSection({ className, children, ...rest }: PopoverSectionProps) {
  return (
    <div className={dsCn("flex flex-col gap-2", className)} {...rest}>
      {children}
    </div>
  );
}