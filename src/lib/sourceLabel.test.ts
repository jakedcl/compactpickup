import assert from 'node:assert/strict'
import test from 'node:test'
import { formatSourceLabel } from '@/lib/sourceLabel'

test('formatSourceLabel shortens fueleconomy.gov query URLs', () => {
  const url =
    'https://www.fueleconomy.gov/feg/PowerSearch.do?action=noform&year=1984&make=Subaru&model=Brat'
  assert.equal(formatSourceLabel(url), 'fueleconomy.gov · 1984 Subaru Brat')
})

test('formatSourceLabel keeps wikipedia path segment', () => {
  const url = 'https://en.wikipedia.org/wiki/Subaru_BRAT'
  assert.equal(formatSourceLabel(url), 'en.wikipedia.org/wiki/Subaru_BRAT')
})

test('formatSourceLabel shortens Wikimedia Commons file URLs', () => {
  const url = 'https://commons.wikimedia.org/wiki/File:1995_Toyota_T100_Xtracab.jpg'
  assert.equal(formatSourceLabel(url), 'Wikimedia Commons: 1995 Toyota T100 Xtracab.jpg')
})