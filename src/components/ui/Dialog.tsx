"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe } from "./ds-focus";
import { Button } from "./Button";

/** Modal dialog on the native <dialog> element (focus trap via showModal). */
export type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** When true, omit the default Close footer row. */
  hideFooter?: boolean;
  className?: string;
};

export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  hideFooter = false,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={dsCn(
        "fixed z-[var(--z-ds-dialog)] m-auto w-[min(100%-2rem,28rem)] max-w-lg rounded-ds-lg border border-ds-line bg-ds-surface p-0 font-ds-sans text-ds-ink shadow-ds-pop backdrop:bg-ds-ink/45",
        dsMotionSafe,
        className,
      )}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="flex max-h-[min(85vh,40rem)] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-ds-line px-4 py-3">
          <h2 id={titleId} className="text-ds-h2 font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            className={dsCn(
              "inline-flex h-11 w-11 items-center justify-center rounded-ds-md text-ds-muted hover:bg-ds-surface-soft hover:text-ds-ink",
              dsFocusRing,
            )}
            onClick={onClose}
          >
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </button>
        </header>
        <div className="overflow-auto px-4 py-3 text-ds-body">{children}</div>
        {hideFooter ? null : footer !== undefined ? (
          <footer className="border-t border-ds-line px-4 py-3">{footer}</footer>
        ) : (
          <footer className="border-t border-ds-line px-4 py-3">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </footer>
        )}
      </div>
    </dialog>
  );
}