'use client'

import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { Button } from '@/components/ui/ds-index'

export default function Error({ reset }: { error: Error; reset: () => void }) {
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