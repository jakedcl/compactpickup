/**
 * Human-readable citation labels for source URLs (truck detail list).
 * Full URL stays in href; this is the visible text only.
 */

const SHORT_PATH_MAX = 40

/** Hostname without www. en.wikipedia.org becomes wikipedia.org. */
export function displaySourceHost(hostname: string): string {
  const host = hostname.replace(/^www\./, '')
  if (host === 'en.wikipedia.org') return 'wikipedia.org'
  return host
}

function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/** Wikipedia article title, spaces instead of underscores. */
function wikipediaTitle(pathname: string): string | null {
  const match = pathname.match(/\/wiki\/([^#/]+)/)
  if (!match) return null
  const title = decodeSegment(match[1]).replace(/_/g, ' ').trim()
  return title || null
}

/** Commons file name without the File: prefix, spaces instead of underscores. */
function commonsTitle(pathname: string): string | null {
  const segment = pathname.split('/').filter(Boolean).pop()
  if (!segment) return null
  const raw = decodeSegment(segment)
  const filename = raw.startsWith('File:') ? raw.slice('File:'.length) : raw
  const title = filename.replace(/_/g, ' ').trim()
  return title || null
}

/** Path without a leading slash, shortened to the last segment if it is long. */
export function shortenSourcePath(pathname: string): string {
  if (!pathname || pathname === '/') return ''
  const trimmed = decodeSegment(pathname).replace(/\/$/, '').replace(/^\//, '')
  if (!trimmed) return ''
  if (trimmed.length <= SHORT_PATH_MAX) return trimmed
  const last = trimmed.split('/').filter(Boolean).pop() ?? trimmed
  if (last.length <= SHORT_PATH_MAX) return last
  return `${last.slice(0, SHORT_PATH_MAX - 1)}…`
}

export function formatSourceLabel(url: string): string {
  try {
    const parsed = new URL(url)
    const rawHost = parsed.hostname.replace(/^www\./, '')
    const host = displaySourceHost(parsed.hostname)

    if (rawHost === 'fueleconomy.gov') {
      const year = parsed.searchParams.get('year')
      const make = parsed.searchParams.get('make')
      const model = parsed.searchParams.get('model')
      const parts = [year, make, model].filter(Boolean)
      if (parts.length) return `${host} · ${parts.join(' ')}`
    }

    if (rawHost === 'en.wikipedia.org' || rawHost === 'wikipedia.org' || rawHost.endsWith('.wikipedia.org')) {
      const title = wikipediaTitle(parsed.pathname)
      if (title) return `${host} · ${title}`
    }

    if (rawHost === 'commons.wikimedia.org') {
      const title = commonsTitle(parsed.pathname)
      if (title) return `${host} · ${title}`
    }

    const path = shortenSourcePath(parsed.pathname)
    return path ? `${host} · ${path}` : host
  } catch {
    return url
  }
}
