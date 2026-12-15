'use client'

import { useEffect, useState } from 'react'

/** Keep overlay nodes mounted through exit transitions (opacity/transform only). */
export function usePresence(open: boolean, exitMs = 180): { mounted: boolean; visible: boolean } {
  const [held, setHeld] = useState(open)
  const [visible, setVisible] = useState(open)

  useEffect(() => {
    if (open) {
      setHeld(true)
      setVisible(true)
      return undefined
    }
    setVisible(false)
    const timer = window.setTimeout(() => setHeld(false), exitMs)
    return () => window.clearTimeout(timer)
  }, [open, exitMs])

  return { mounted: open || held, visible: open ? visible : false }
}