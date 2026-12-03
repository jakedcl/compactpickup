'use client'

import { CatalogPageHeader } from '@/components/catalog/CatalogPageShell'
import { Button } from '@/components/ui/ds-index'
import { BinderShell } from '@/app/binder/shell'

export default function BinderError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <BinderShell>
      <CatalogPageHeader kicker="Binder" title="Photo library" lede="The page did not finish loading." />
      <Button type="button" variant="secondary" onClick={() => reset()}>
        Try again
      </Button>
    </BinderShell>
  )
}