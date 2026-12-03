import { Card } from '@/components/ui/ds-index'
import {
  cleanText,
  displayEngines,
  formatHorsepower,
  type TruckSpecData,
} from '@/lib/truckDisplay'

export default function TruckEnginePanels({ truck }: { truck: TruckSpecData }) {
  const engines = displayEngines(truck.engines)
  if (!engines.length) return null

  return (
    <section className="space-y-3">
      <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">Engines</h2>
      <div className="grid gap-2.5">
        {engines.map((engine, index) => {
          const name = cleanText(engine.name) || `Engine ${index + 1}`
          const displacement = cleanText(engine.displacement)
          const config = cleanText(engine.config)
          const years = cleanText(engine.years)
          const metaParts = [displacement, config, years].filter(Boolean)
          const hp = formatHorsepower(engine.hp)
          const notes = cleanText(engine.notes)

          return (
            <Card
              key={engine._key || `${name}-${index}`}
              padding="md"
              elevation="card"
              className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1"
            >
              <div className="min-w-0">
                <p className="font-ds-sans text-ds-body font-semibold text-ds-ink">{name}</p>
                {metaParts.length > 0 ? (
                  <p className="font-ds-mono text-ds-meta text-ds-muted">{metaParts.join(' · ')}</p>
                ) : null}
              </div>
              <div className="text-right">
                <p className="font-ds-sans text-[1.375rem] font-semibold leading-none tracking-tight text-ds-ink">
                  {hp ? hp.replace(' hp', '') : '—'}
                  <span className="mt-1 block text-ds-meta font-normal text-ds-muted">hp</span>
                </p>
              </div>
              {notes ? <p className="col-span-full text-ds-meta text-ds-muted">{notes}</p> : null}
            </Card>
          )
        })}
      </div>
    </section>
  )
}