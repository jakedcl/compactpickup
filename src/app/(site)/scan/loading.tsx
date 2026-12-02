import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import { Panel } from '@/components/ui/ds-index'

export default function Loading() {
  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader title="Scanner: Find that truck model" />
      <Panel variant="outline" className="scan-panel">
        <p className="scan-device-wait font-ds-sans text-ds-body text-ds-muted" role="status">
          Loading the scanner
        </p>
      </Panel>
    </CatalogPageShell>
  )
}