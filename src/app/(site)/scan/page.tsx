import type { Metadata } from 'next'
import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { getCatalog } from '@/lib/getCatalog'
import { toScanTruck, type ScanCatalogTruck } from '@/lib/binder/scan-types'
import { buildShareMetadata } from '@/lib/metadata'
import ScannerSlot from './scanner-slot'

export const revalidate = 3600

export const metadata: Metadata = buildShareMetadata({
  title: 'Scan a truck · Compact Pickup',
  description: 'Photograph a compact pickup and see the closest truck in the catalog.',
  path: '/scan',
})

export default async function ScanPage() {
  let trucks: ScanCatalogTruck[] = []
  let catalogStatus: 'ready' | 'error' = 'ready'
  try {
    const catalog = await getCatalog()
    trucks = catalog
      .flatMap((truck) => {
        const option = toScanTruck(truck)
        return option ? [option] : []
      })
      .sort((a, b) => a.maker.localeCompare(b.maker) || a.title.localeCompare(b.title) || a.id.localeCompare(b.id))
  } catch {
    catalogStatus = 'error'
  }
  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader title="Scanner: Find that truck model" />
      <ScannerSlot trucks={trucks} catalogStatus={catalogStatus} />
    </CatalogPageShell>
  )
}