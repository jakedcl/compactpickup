import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { Skeleton } from '@/components/ui/ds-index'

export default function Loading() {
  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader title="Scanner: Find that truck model" />
      <Skeleton className="mx-auto aspect-square w-full max-w-[420px] rounded-ds-lg" aria-hidden />
    </CatalogPageShell>
  )
}