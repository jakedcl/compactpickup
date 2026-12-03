"use client";

import type { ReactNode } from "react";
import { useEffect, useId } from "react";
import { dsCn } from "./ds-cn";
import { dsMotionSafe } from "./ds-focus";
import { IconButton } from "./IconButton";

/** Mobile filter sheet: backdrop + slide-up panel. */
export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
};

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  className,
}: BottomSheetProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[var(--z-ds-sheet)] flex flex-col justify-end font-ds-sans"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close sheet"
        className={dsCn(
          "absolute inset-0 bg-ds-ink/40 motion-safe:transition-opacity motion-reduce:transition-none",
        )}
        onClick={onClose}
      />
      <div
        className={dsCn(
          "relative max-h-[85vh] overflow-auto rounded-t-ds-lg border border-ds-line bg-ds-surface shadow-ds-pop",
          dsMotionSafe,
          "motion-safe:translate-y-0 motion-reduce:translate-y-0",
          className,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="sticky top-0 flex items-center justify-between gap-2 border-b border-ds-line bg-ds-surface px-4 py-3">
          <h2 id={titleId} className="text-ds-h2 font-semibold text-ds-ink">
            {title}
          </h2>
          <IconButton label="Close" variant="ghost" onClick={onClose}>
            <span aria-hidden className="text-lg leading-none">
              ×
            </span>
          </IconButton>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}