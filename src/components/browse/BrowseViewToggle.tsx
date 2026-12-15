'use client'

import { useLayoutEffect, useRef, useState } from 'react'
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
  const groupRef = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState({ width: 0, left: 0 })

  useLayoutEffect(() => {
    const root = groupRef.current
    if (!root) return
    const selected = root.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!selected) return
    const parent = root.getBoundingClientRect()
    const rect = selected.getBoundingClientRect()
    setPill({ width: rect.width, left: rect.left - parent.left })
  }, [value])

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label="Results layout"
      className={dsCn(
        'relative inline-flex shrink-0 rounded-ds-md border border-ds-line bg-ds-surface-soft p-0.5',
        className,
      )}
    >
      {pill.width > 0 ? (
        <span
          aria-hidden
          className="ds-toggle-pill pointer-events-none absolute bottom-0.5 top-0.5 rounded-ds-sm bg-ds-surface shadow-ds-card motion-reduce:transition-none"
          style={{ width: pill.width, transform: `translateX(${pill.left}px)` }}
        />
      ) : null}
      {options.map((option) => {
        const selected = option.id === value
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            className={dsCn(
              'relative z-[1] inline-flex min-w-[4.5rem] items-center justify-center rounded-ds-sm px-3 text-ds-chip font-medium',
              dsTouchMin,
              dsFocusRing,
              dsMotionSafe,
              'cursor-pointer',
              selected ? 'text-ds-ink' : 'text-ds-muted hover:text-ds-ink',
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