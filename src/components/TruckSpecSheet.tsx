import { Card, Table } from '@/components/ui/ds-index'
import { specRows, type TruckSpecData } from '@/lib/truckDisplay'
import type { ReactNode } from 'react'

function SpecValue({ value }: { value: string | string[] }) {
  if (typeof value === 'string') return <>{value}</>
  return (
    <div className="space-y-1">
      {value.map((item) => (
        <div key={item}>{item}</div>
      ))}
    </div>
  )
}

function SpecCell({
  value,
  note,
  detail,
}: {
  value: string | string[] | undefined
  note?: string | null
  detail?: string | null
}) {
  const parts: ReactNode[] = []
  if (value && (typeof value === 'string' || value.length > 0)) {
    parts.push(<SpecValue value={value} />)
  }
  if (note) {
    parts.push(
      <p key="note" className="mt-1 text-ds-meta text-ds-muted">
        {note}
      </p>,
    )
  }
  if (detail) {
    parts.push(
      <p key="detail" className="mt-1 text-ds-meta text-ds-muted">
        {detail}
      </p>,
    )
  }
  return parts.length ? <>{parts}</> : null
}

export default function TruckSpecSheet({ truck }: { truck: TruckSpecData }) {
  const rows = specRows(truck)
  if (!rows.length) return null

  return (
    <section id="spec-sheet" className="scroll-mt-24 space-y-3">
      <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">Spec sheet</h2>
      <Card padding="none" elevation="flat" className="overflow-hidden">
        <Table
          rows={rows.map((row) => ({
            label: row.label,
            value: (
              <SpecCell value={row.value} note={row.note ?? undefined} detail={row.detail ?? undefined} />
            ),
          }))}
        />
      </Card>
    </section>
  )
}