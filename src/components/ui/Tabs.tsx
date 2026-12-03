"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe } from "./ds-focus";

export type TabItem = {
  id: string;
  label: string;
  panel: ReactNode;
};

/** Accessible tablist; pass controlled value + onChange for state. */
export type TabsProps = {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
};

export function Tabs({
  items,
  value,
  onChange,
  className,
  ariaLabel = "Sections",
}: TabsProps) {
  const baseId = useId();

  return (
    <div className={dsCn("font-ds-sans", className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-1 border-b border-ds-line"
      >
        {items.map((item) => {
          const selected = item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={selected ? 0 : -1}
              className={dsCn(
                "min-h-11 rounded-t-ds-md px-4 text-ds-chip font-medium",
                dsFocusRing,
                dsMotionSafe,
                selected
                  ? "border border-b-0 border-ds-line bg-ds-surface text-ds-ink"
                  : "text-ds-muted hover:text-ds-ink",
              )}
              onClick={() => onChange(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <div
            key={item.id}
            role="tabpanel"
            id={`${baseId}-panel-${item.id}`}
            aria-labelledby={`${baseId}-tab-${item.id}`}
            hidden={!selected}
            className="py-4 text-ds-body text-ds-ink"
          >
            {selected ? item.panel : null}
          </div>
        );
      })}
    </div>
  );
}