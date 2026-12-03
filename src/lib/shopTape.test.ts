import assert from 'node:assert/strict'
import test from 'node:test'
import { cardSticker, sourceStampText, tapeYears } from './shopTape'

test('cardSticker finds turbo in a catalog rank blob', () => {
  assert.equal(cardSticker({ rank: { engine: '2.1 l14 diesel turbo 85' } }), 'Turbo')
})
test('cardSticker finds turbo in engine name and in config', () => {
  assert.equal(cardSticker({ engines: [{ name: '2.1 L Renault J8S turbodiesel' }] }), 'Turbo')
  assert.equal(cardSticker({ engines: [{ name: 'X', config: 'I4 Turbocharged' }] }), 'Turbo')
})
test('cardSticker is null without turbo or engines', () => {
  assert.equal(cardSticker({ rank: { engine: '2.4 22r i4' } }), null)
  assert.equal(cardSticker({ engines: [{ name: '22R', config: 'I4' }, null] }), null)
  assert.equal(cardSticker({}), null)
})
test('tapeYears compacts the end year', () => {
  assert.equal(tapeYears({ start: 1978, end: 1987 }), '1978–87')
  assert.equal(tapeYears({ years: '1986–1992' }), '1986–92')
  assert.equal(tapeYears({ start: 1994, end: 2004 }), '1994–04')
})
test('tapeYears handles a single year, open ranges and missing data', () => {
  assert.equal(tapeYears({ start: 1990, end: 1990 }), '1990')
  assert.equal(tapeYears({ start: 2019, end: 2026, years: '2019–now' }), '2019')
  assert.equal(tapeYears({}), null)
  assert.equal(tapeYears({ start: null, end: null, years: '' }), null)
})
test('sourceStampText counts refs', () => {
  assert.equal(sourceStampText(['a', 'b', 'c', 'd']), 'Sourced · 4 refs')
  assert.equal(sourceStampText(['a']), 'Sourced · 1 ref')
  assert.equal(sourceStampText([]), null)
  assert.equal(sourceStampText(null), null)
  assert.equal(sourceStampText(['', null]), null)
})
