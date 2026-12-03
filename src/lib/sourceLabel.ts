/**
 * Human-readable citation labels for source URLs (truck detail list).
 */
export function formatSourceLabel(url: string): string {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname.replace(/^www\./, '')

    if (host === 'fueleconomy.gov') {
      const year = parsed.searchParams.get('year')
      const make = parsed.searchParams.get('make')
      const model = parsed.searchParams.get('model')
      const parts = [year, make, model].filter(Boolean)
      if (parts.length) return `${host} · ${parts.join(' ')}`
    }

    if (host === 'en.wikipedia.org') {
      const segment = parsed.pathname.split('/').pop()
      if (segment) return `${host}/wiki/${segment}`
    }

    if (host === 'commons.wikimedia.org') {
      const segment = parsed.pathname.split('/').pop()
      if (segment) {
        const raw = decodeURIComponent(segment)
        const filename = raw.startsWith('File:') ? raw.slice('File:'.length) : raw
        const readable = filename.replace(/_/g, ' ')
        return `Wikimedia Commons: ${readable}`
      }
    }

    const path = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/$/, '')
    return `${host}${path}`
  } catch {
    return url
  }
}