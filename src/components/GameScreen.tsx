'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import NameThatTruck from '@/components/NameThatTruck'
import { Button } from '@/components/ui/ds-index'
import type { GameStill } from '@/lib/gameDeck'

export default function GameScreen({
  stills,
  status,
  onRetry,
}: {
  stills: GameStill[]
  status: 'ready' | 'error'
  onRetry: () => Promise<void>
}) {
  const router = useRouter()
  const [retrying, setRetrying] = useState(false)

  const retry = useCallback(() => {
    setRetrying(true)
    void onRetry()
      .then(() => router.refresh())
      .catch(() => setRetrying(false))
  }, [onRetry, router])

  useEffect(() => {
    setRetrying(false)
  }, [stills, status])

  if (retrying) {
    return (
      <main className="mx-auto w-full max-w-[860px] px-4 py-10 font-ds-sans text-ds-body text-ds-ink">
        <h1 className="sr-only">Name that truck</h1>
        <p className="text-ds-muted">Loading the round…</p>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="mx-auto w-full max-w-[860px] px-4 py-10 font-ds-sans text-ds-body text-ds-ink">
        <h1 className="sr-only">Name that truck</h1>
        <p className="text-ds-danger" role="alert">
          Could not load the stills.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" onClick={retry}>
            Try again
          </Button>
          <Button type="button" variant="secondary" onClick={() => router.push('/')}>
            Exit
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="font-ds-sans text-ds-ink">
      <h1 className="sr-only">Name that truck</h1>
      <NameThatTruck stills={stills} />
    </main>
  )
}