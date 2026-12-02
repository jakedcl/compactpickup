'use client'

import { Button, Popover, PopoverSection } from '@/components/ui/ds-index'
import { countForFilterOption } from '@/lib/filter-counts'
import { filterTrucks, type CatalogTruck, type TruckFilters } from '@/lib/catalog'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'

type Option = { value: string; label: string }

export function BrowseFilterDropdown({
  label,
  dimension,
  options,
  selected,
  filters,
  trucks,
  onToggle,
  onClearDimension,
  className,
}: {
  label: string
  dimension: keyof Omit<TruckFilters, 'q'>
  options: Option[]
  selected: string[]
  filters: TruckFilters
  trucks: CatalogTruck[]
  onToggle: (value: string) => void
  onClearDimension: () => void
  className?: string
}) {
  if (!options.length) return null

  const matchCount = filterTrucks(trucks, filters).length

  const trigger = (
    <span className="flex items-center gap-1.5">
      <span>{label}</span>
      {selected.length > 0 ? (
        <span className="font-ds-mono text-ds-meta text-ds-muted">· {selected.length}</span>
      ) : null}
    </span>
  )

  return (
    <Popover
      label={`${label} filters`}
      trigger={trigger}
      className={dsCn('hidden md:inline-block', className)}
      panelClassName="w-72 max-w-[calc(100vw-2rem)]"
    >
      <PopoverSection>
        <ul className="m-0 max-h-56 list-none overflow-auto p-0">
          {options.map((option) => {
            const on = selected.includes(option.value)
            const count = countForFilterOption(trucks, filters, dimension, option.value)
            return (
              <li key={option.value}>
                <button
                  type="button"
                  className={dsCn(
                    'flex min-h-11 w-full items-center gap-2.5 rounded-ds-md px-1.5 text-left text-ds-body hover:bg-ds-surface-soft',
                    dsFocusRing,
                    on && 'bg-ds-surface-soft',
                  )}
                  aria-pressed={on}
                  onClick={() => onToggle(option.value)}
                >
                  <span
                    aria-hidden
                    className={dsCn(
                      'flex h-4 w-4 shrink-0 items-center justify-center rounded-ds-sm border border-ds-line',
                      on && 'border-ds-accent bg-ds-accent',
                    )}
                  >
                    {on ? (
                      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-ds-surface" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M2 6l3 3 5-5" />
                      </svg>
                    ) : null}
                  </span>
                  <span className="flex-1">{option.label}</span>
                  <span className="font-ds-mono text-ds-meta text-ds-muted">{count}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center justify-between gap-2 border-t border-ds-line pt-3">
          <Button type="button" variant="ghost" size="sm" disabled={selected.length === 0} onClick={onClearDimension}>
            Clear
          </Button>
          <span className="text-ds-meta font-medium text-ds-ink" aria-live="polite">
            Show {matchCount} {matchCount === 1 ? 'truck' : 'trucks'}
          </span>
        </div>
      </PopoverSection>
    </Popover>
  )
}

