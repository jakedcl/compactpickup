/** Browse results layout from `?view=table` (default grid). */
export type BrowseView = 'grid' | 'table'

export function readBrowseView(params: URLSearchParams): BrowseView {
  return params.get('view') === 'table' ? 'table' : 'grid'
}

/** Merge layout param into an existing filter query string (`?maker=...` or ``). */
export function withBrowseViewQuery(filterQuery: string, view: BrowseView): string {
  const search = filterQuery.startsWith('?') ? filterQuery.slice(1) : filterQuery
  const params = new URLSearchParams(search)
  if (view === 'table') {
    params.set('view', 'table')
  } else {
    params.delete('view')
  }
  const next = params.toString()
  return next ? `?${next}` : ''
}