import { Table } from '@/components/ui/ds-index'
import type { ContentPanelRow } from '@/lib/contentSections'

function ArticlePanelSection({
  title,
  rows,
}: {
  title: string
  rows: ContentPanelRow[]
}) {
  if (!rows.length) return null
  return (
    <section className="space-y-3">
      <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">{title}</h2>
      <Table
        rows={rows.map((row) => ({
          label: row.label || '',
          value: row.value,
        }))}
      />
    </section>
  )
}

export default function TruckArticlePanels({
  trims,
  cabBed,
  drivetrain,
  highlights,
}: {
  trims: ContentPanelRow[]
  cabBed: ContentPanelRow[]
  drivetrain: ContentPanelRow[]
  highlights: ContentPanelRow[]
}) {
  return (
    <>
      <ArticlePanelSection title="Trims" rows={trims} />
      <ArticlePanelSection title="Cab and bed" rows={cabBed} />
      <ArticlePanelSection title="Drivetrain" rows={drivetrain} />
      {highlights.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">Highlights</h2>
          <ul className="space-y-2 font-ds-sans text-ds-body text-ds-ink">
            {highlights.map((row, index) => (
              <li key={row.label || `highlight-${index}`}>
                {row.label ? (
                  <span className="font-medium text-ds-muted">{row.label}: </span>
                ) : null}
                {row.value}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}