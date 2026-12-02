"use client";

import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { useId, useRef, useState } from "react";
import { dsCn } from "./ds-cn";
import { dsFocusRing, dsMotionSafe } from "./ds-focus";

/** Combobox search field; render suggestions via children (listbox options). */
export type SearchBoxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "role" | "type" | "onChange"
> & {
  label?: string;
  onValueChange?: (value: string) => void;
  onChange?: InputHTMLAttributes<HTMLInputElement>["onChange"];
  suggestionsOpen?: boolean;
  onSuggestionsOpenChange?: (open: boolean) => void;
  suggestions?: ReactNode;
  listId?: string;
  activeDescendant?: string;
  inputRef?: Ref<HTMLInputElement>;
  inputDataAttrs?: Record<string, string>;
  /** Trailing control inside the field (e.g. scan camera link). */
  trailing?: ReactNode;
};

export function SearchBox({
  label = "Search",
  className,
  suggestions,
  suggestionsOpen,
  onSuggestionsOpenChange,
  onValueChange,
  onChange,
  onFocus,
  onBlur,
  listId: listIdProp,
  activeDescendant,
  inputRef,
  inputDataAttrs,
  trailing,
  value,
  defaultValue,
  ...inputProps
}: SearchBoxProps) {
  const autoId = useId();
  const inputId = inputProps.id ?? `${autoId}-search`;
  const listId = listIdProp ?? `${autoId}-listbox`;
  const comboRef = useRef<HTMLDivElement>(null);
  const [internalOpen, setInternalOpen] = useState(false);
  const open = suggestionsOpen ?? internalOpen;

  const setOpen = (next: boolean) => {
    onSuggestionsOpenChange?.(next);
    if (suggestionsOpen === undefined) setInternalOpen(next);
  };

  return (
    <div ref={comboRef} className={dsCn("relative font-ds-sans", className)}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div className="relative">
      <input
        {...inputProps}
        {...inputDataAttrs}
        ref={inputRef}
        id={inputId}
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeDescendant}
        value={value}
        defaultValue={defaultValue}
        className={dsCn(
          "min-h-11 w-full rounded-ds-md border border-ds-line bg-ds-surface px-3 font-ds-sans text-ds-body text-ds-ink placeholder:text-ds-muted",
          trailing ? "pr-11" : null,
          dsFocusRing,
          dsMotionSafe,
        )}
        onChange={(e) => {
          onChange?.(e);
          onValueChange?.(e.target.value);
          if (e.target.value.length > 0) setOpen(true);
        }}
        onFocus={(e) => {
          onFocus?.(e);
          if (suggestions) setOpen(true);
        }}
        onBlur={(e) => {
          onBlur?.(e);
          window.setTimeout(() => {
            if (!comboRef.current?.contains(document.activeElement)) {
              setOpen(false);
            }
          }, 120);
        }}
      />
      {trailing ? (
        <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          {trailing}
        </div>
      ) : null}
      </div>
      {open && suggestions ? (
        <ul
          id={listId}
          role="listbox"
          className={dsCn(
            "absolute z-[var(--z-ds-dropdown)] mt-1 max-h-64 w-full overflow-auto rounded-ds-md border border-ds-line bg-ds-surface py-1 shadow-ds-pop",
          )}
        >
          {suggestions}
        </ul>
      ) : null}
    </div>
  );
}

/** One suggestion row inside SearchBox listbox. */
export type SearchSuggestionProps = {
  id: string;
  selected?: boolean;
  children: ReactNode;
  onSelect?: () => void;
};

export function SearchSuggestion({
  id,
  selected,
  children,
  onSelect,
}: SearchSuggestionProps) {
  return (
    <li role="presentation">
      <button
        type="button"
        id={id}
        role="option"
        aria-selected={selected}
        className={dsCn(
          "flex min-h-11 w-full items-center gap-2 px-3 text-left text-ds-body text-ds-ink",
          dsFocusRing,
          selected && "bg-ds-accent-soft",
          "hover:bg-ds-surface-soft",
        )}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onSelect}
      >
        {children}
      </button>
    </li>
  );
}