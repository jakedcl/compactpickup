import { CatalogPageHeader } from '@/components/catalog/CatalogPageShell'
import { Skeleton } from '@/components/ui/ds-index'
import { BinderShell } from '@/app/binder/shell'

export default function AdminLoading() {
  return (
    <BinderShell>
      <CatalogPageHeader kicker="Binder" title="Photo library" />
      <Skeleton className="h-6 w-48 rounded-ds-md" />
    </BinderShell>
  )
}