"use client";

import type { ReactNode } from "react";
import { useEffect, useId } from "react";
import { usePresence } from "@/lib/usePresence";
import { dsCn } from "./ds-cn";
import { IconButton } from "./IconButton";

/** Mobile filter sheet: backdrop + slide-up panel. */
export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  panelClassName?: string;
};

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  className,
  panelClassName,
}: BottomSheetProps) {
  const titleId = useId();
  const { mounted, visible } = usePresence(open, 180);
  const state = visible ? "open" : "closed";

  useEffect(() => {
    if (!mounted) return;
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
  }, [mounted, onClose]);

  if (!mounted) return null;

  return (
    <div
      className="fixed inset-0 z-[var(--z-ds-sheet)] flex flex-col justify-end font-ds-sans"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close sheet"
        className={dsCn("ds-overlay-backdrop absolute inset-0 bg-ds-ink/40 motion-reduce:transition-none")}
        data-state={state}
        onClick={onClose}
      />
      <div
        className={dsCn(
          "ds-sheet-panel relative max-h-[85vh] overflow-auto rounded-t-ds-lg border border-ds-line bg-ds-surface shadow-ds-pop motion-reduce:transition-none",
          className,
        )}
        data-state={state}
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
        <div className={dsCn("p-4", panelClassName)}>{children}</div>
      </div>
    </div>
  );
}