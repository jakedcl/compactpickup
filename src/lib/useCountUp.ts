'use client'

import { useLayoutEffect, useState } from 'react'
import { prefersReducedMotion } from '@/lib/prefersReducedMotion'

/** Count from 0 to `target` over `durationMs` (ease-out). Instant when reduced motion. */
export function useCountUp(target: number, durationMs = 400): number {
  const [value, setValue] = useState(0)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target)
      return undefined
    }
    setValue(0)
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      const eased = 1 - (1 - t) ** 3
      setValue(Math.round(target * eased))
      if (t < 1) frame = requestAnimationFrame(step)
      else setValue(target)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs])

  return value
}