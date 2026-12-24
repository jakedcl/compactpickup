'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'
import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { Button } from '@/components/ui/ds-index'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader
        kicker="Error"
        title="Something went wrong"
        lede="The page did not finish loading."
      />
      <Button type="button" variant="primary" onClick={() => reset()}>
        Try again
      </Button>
    </CatalogPageShell>
  )
}