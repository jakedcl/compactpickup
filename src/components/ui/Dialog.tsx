"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { usePresence } from "@/lib/usePresence";
import { dsCn } from "./ds-cn";
import { dsFocusRing } from "./ds-focus";
import { Button } from "./Button";

const EXIT_MS = 150;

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
  const { mounted, visible } = usePresence(open, EXIT_MS);
  const panelState = visible ? "open" : "closed";

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !mounted) return;
    if (open && !el.open) {
      el.showModal();
    }
  }, [open, mounted]);

  useEffect(() => {
    if (open) return undefined;
    const el = ref.current;
    if (!el?.open) return undefined;
    const timer = window.setTimeout(() => {
      if (ref.current?.open) ref.current.close();
    }, EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (mounted) return undefined;
    const el = ref.current;
    if (el?.open) el.close();
    return undefined;
  }, [mounted]);

  if (!mounted) return null;

  return (
    <dialog
      ref={ref}
      aria-label={title}
      aria-labelledby={titleId}
      className={dsCn(
        "ds-dialog fixed z-[var(--z-ds-dialog)] m-auto w-[min(100%-2rem,28rem)] max-w-lg border-0 bg-transparent p-0 font-ds-sans text-ds-ink backdrop:bg-ds-ink/0",
        className,
      )}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        className={dsCn(
          "ds-dialog-panel flex max-h-[min(85vh,40rem)] flex-col rounded-ds-lg border border-ds-line bg-ds-surface shadow-ds-pop motion-reduce:transition-none",
        )}
        data-state={panelState}
      >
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