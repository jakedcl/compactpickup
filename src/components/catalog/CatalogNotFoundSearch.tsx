'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { SearchGlyph } from '@/components/CatalogSearchSuggest'
import { SearchBox } from '@/components/ui/ds-index'
import { EMPTY_FILTERS, filtersToQuery } from '@/lib/catalog'

/** Compact search on the 404 page (same destination as home search). */
export default function CatalogNotFoundSearch() {
  const router = useRouter()
  const [q, setQ] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    router.push(`/browse${filtersToQuery({ ...EMPTY_FILTERS, q })}`)
  }

  return (
    <form role="search" className="mt-6 max-w-md" onSubmit={submit}>
      <label htmlFor="not-found-search" className="sr-only">
        Search trucks
      </label>
      <div className="home-search-focus flex items-stretch gap-2 rounded-ds-md border border-ds-line bg-ds-surface p-1.5 shadow-ds-card">
        <div className="relative min-w-0 flex-1">
          <SearchGlyph className="pointer-events-none absolute left-3 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-ds-muted" />
          <SearchBox
            id="not-found-search"
            label="Search trucks"
            placeholder="Hilux, 4x4, 22R"
            value={q}
            className="[&_input]:min-h-11 [&_input]:border-0 [&_input]:pl-10 [&_input]:shadow-none"
            onValueChange={setQ}
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-ds-md bg-ds-ink px-4 text-ds-body font-medium text-ds-surface hover:bg-ds-muted"
        >
          Search
        </button>
      </div>
    </form>
  )
}