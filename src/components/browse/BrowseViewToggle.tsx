'use client'

import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing, dsMotionSafe, dsTouchMin } from '@/components/ui/ds-focus'
import type { BrowseView } from '@/lib/browseView'

const options: Array<{ id: BrowseView; label: string }> = [
  { id: 'grid', label: 'Grid' },
  { id: 'table', label: 'Table' },
]

export function BrowseViewToggle({
  value,
  onChange,
  className,
}: {
  value: BrowseView
  onChange: (view: BrowseView) => void
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label="Results layout"
      className={dsCn(
        'inline-flex shrink-0 rounded-ds-md border border-ds-line bg-ds-surface-soft p-0.5',
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            className={dsCn(
              'inline-flex min-w-[4.5rem] items-center justify-center rounded-ds-sm px-3 text-ds-chip font-medium',
              dsTouchMin,
              dsFocusRing,
              dsMotionSafe,
              'cursor-pointer',
              selected
                ? 'bg-ds-surface text-ds-ink shadow-ds-card'
                : 'text-ds-muted hover:text-ds-ink',
            )}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}