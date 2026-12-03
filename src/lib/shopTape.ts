/** Pure helpers for Shop Tape labels. Every string on tape, stickers and stamps comes from here (real data only). */

type EngineLike = { name?: string | null; config?: string | null } | null | undefined

export type StickerSource = {
  /** Catalog cards: folded engine search text (name, config, displacement, ...). */
  rank?: { engine?: string | null } | null
  /** Truck pages: raw engine records. */
  engines?: Array<EngineLike> | null
}

/** `'Turbo'` when any engine name or config mentions turbo, else null. No other stickers exist. */
export function cardSticker(truck: StickerSource): string | null {
  const text = [
    truck.rank?.engine ?? '',
    ...(truck.engines ?? []).flatMap((engine) => [engine?.name ?? '', engine?.config ?? '']),
  ]
    .join(' ')
    .toLowerCase()
  return text.includes('turbo') ? 'Turbo' : null
}

/** Compact year range for tape: `1978–87`, `1978–1999` stays `1978–99`. null when both years are missing. */
export function tapeYears(truck: { start?: number | null; end?: number | null; years?: string | null }): string | null {
  const fromText = truck.years?.match(/\d{4}/g) ?? []
  const start = typeof truck.start === 'number' ? truck.start : fromText[0] ? Number(fromText[0]) : null
  if (start === null) return null
  const endText = truck.years && /now|present/i.test(truck.years) ? null : fromText[1] ? Number(fromText[1]) : null
  const end = endText ?? (truck.years ? null : typeof truck.end === 'number' ? truck.end : null)
  if (end === null || end === start) return String(start)
  return `${start}–${String(end).slice(-2)}`
}

/** `'Sourced · N refs'` for N >= 1, else null. */
export function sourceStampText(sources: ReadonlyArray<unknown> | null | undefined): string | null {
  const count = (sources ?? []).filter((source) => typeof source === 'string' ? source.trim() !== '' : Boolean(source)).length
  if (count < 1) return null
  return `Sourced · ${count} ${count === 1 ? 'ref' : 'refs'}`
}
