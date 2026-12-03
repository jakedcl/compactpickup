import {
  cleanList,
  cleanText,
  displayEngines,
  formatHorsepower,
  formatProduction,
  glanceFacts,
  type TruckSpecData,
} from '@/lib/truckDisplay'

/** Key facts for the truck detail summary card (mockup grid). */
export function summaryCardFacts(
  truck: TruckSpecData,
  yearRange?: string | null,
): Array<{ label: string; value: string }> {
  const base = glanceFacts(truck, yearRange)
  const byLabel = new Map(base.map((fact) => [fact.label, fact]))

  const years =
    cleanText(yearRange) ||
    byLabel.get('Years')?.value ||
    formatProduction(truck.productionStart, truck.productionEnd)
  if (years) byLabel.set('Years', { label: 'Years', value: years })

  const maxHp = displayEngines(truck.engines).reduce<number | null>((best, engine) => {
    if (typeof engine.hp !== 'number' || !Number.isFinite(engine.hp)) return best
    if (best === null || engine.hp > best) return engine.hp
    return best
  }, null)
  const hpLabel = formatHorsepower(maxHp ?? undefined)
  if (hpLabel) byLabel.set('Max output', { label: 'Max output', value: hpLabel })

  const bodies = cleanList(truck.bodyStyles)
  if (bodies?.length) byLabel.set('Body', { label: 'Body', value: bodies[0] })

  const plants = cleanList(truck.assemblyPlants)
  if (plants?.length) byLabel.set('Built in', { label: 'Built in', value: plants[0] })

  const order = ['Years', 'Drivetrain', 'Engines', 'Max output', 'Body', 'Built in', 'Sold in']
  const facts: Array<{ label: string; value: string }> = []
  for (const label of order) {
    const fact = byLabel.get(label)
    if (fact) facts.push(fact)
  }
  return facts.slice(0, 6)
}