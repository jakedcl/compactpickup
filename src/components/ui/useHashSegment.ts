'use client'

import { useEffect, useState } from 'react'

/** Fragment id from `location.hash` (no `#`). `null` before mount and when the hash is empty. */
export function useHashSegment(): string | null {
  const [segment, setSegment] = useState<string | null>(null)

  useEffect(() => {
    const read = () => {
      const value = window.location.hash.replace(/^#/, '')
      setSegment(value || null)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  return segment
}