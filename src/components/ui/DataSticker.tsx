import { dsCn } from "./ds-cn";

/**
 * Blue die-cut sticker. Text is a string from src/lib/shopTape.ts (today only "Turbo"), never typed by hand.
 * Absolutely positioned: the parent must be position: relative and must not clip overflow.
 * The sticker repeats a fact shown in the specs, so it is hidden from screen readers.
 */
export function DataSticker({ children, inset, className }: { children: string; inset?: boolean; className?: string }) {
  return (
    <span data-identity="sticker" aria-hidden className={dsCn("st-sticker", inset && "st-sticker--inset", className)}>
      {children}
    </span>
  );
}
