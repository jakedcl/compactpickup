import assert from 'node:assert/strict'
import test from 'node:test'
import { summaryCardFacts } from '@/lib/truckSummaryFacts'
import type { TruckSpecData } from '@/lib/truckDisplay'

test('summaryCardFacts adds max output and assembly when data exists', () => {
  const truck: TruckSpecData = {
    productionStart: 1978,
    productionEnd: 1987,
    drivetrains: ['4WD'],
    bodyStyles: ['Coupé utility'],
    assemblyPlants: ['Ōta, Japan'],
    engines: [{ name: '1.8 L turbo', hp: 94, config: 'H4' }],
  }
  const facts = summaryCardFacts(truck, '1978–1987')
  const labels = facts.map((f) => f.label)
  assert.ok(labels.includes('Max output'))
  assert.ok(labels.includes('Built in'))
  assert.equal(facts.find((f) => f.label === 'Max output')?.value, '94 hp')
})