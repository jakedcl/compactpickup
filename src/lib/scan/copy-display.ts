/** Presentation-only: sentence-case for stored ALL CAPS visitor copy (source strings stay unchanged). */
export function displayStoredAllCaps(copy: string): string {
  const trimmed = copy.trim()
  if (!trimmed) return trimmed
  const lower = trimmed.toLowerCase()
  return lower.replace(/(^|[.!?]\s+)([a-z])/g, (_, gap, letter) => `${gap}${letter.toUpperCase()}`)
}