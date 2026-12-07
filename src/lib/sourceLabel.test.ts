import assert from 'node:assert/strict'
import test from 'node:test'
import { formatSourceLabel, shortenSourcePath } from '@/lib/sourceLabel'

test('formatSourceLabel shortens fueleconomy.gov query URLs', () => {
  const url =
    'https://www.fueleconomy.gov/feg/PowerSearch.do?action=noform&year=1984&make=Subaru&model=Brat'
  assert.equal(formatSourceLabel(url), 'fueleconomy.gov · 1984 Subaru Brat')
})

test('formatSourceLabel uses wikipedia.org and a readable title', () => {
  const url = 'https://en.wikipedia.org/wiki/Chevrolet_S-10'
  assert.equal(formatSourceLabel(url), 'wikipedia.org · Chevrolet S-10')
})

test('formatSourceLabel keeps non-English Wikipedia hosts', () => {
  const url = 'https://es.wikipedia.org/wiki/Chevrolet_S-10'
  assert.equal(formatSourceLabel(url), 'es.wikipedia.org · Chevrolet S-10')
})

test('formatSourceLabel shortens Wikimedia Commons file URLs', () => {
  const url = 'https://commons.wikimedia.org/wiki/File:1995_Toyota_T100_Xtracab.jpg'
  assert.equal(formatSourceLabel(url), 'commons.wikimedia.org · 1995 Toyota T100 Xtracab.jpg')
})

test('formatSourceLabel uses the host plus a short path', () => {
  assert.equal(
    formatSourceLabel('https://classicindustries.com/chevrolet/s10/parts.html'),
    'classicindustries.com · chevrolet/s10/parts.html',
  )
})

test('formatSourceLabel shortens a long path to the last segment', () => {
  const url = 'https://www.hemmings.com/stories/features/1994-chevrolet-s-10-history'
  assert.equal(formatSourceLabel(url), 'hemmings.com · 1994-chevrolet-s-10-history')
})

test('formatSourceLabel truncates an oversized last segment', () => {
  const slug = 'a'.repeat(60)
  assert.equal(formatSourceLabel(`https://example.com/posts/${slug}`), `example.com · ${'a'.repeat(39)}…`)
})

test('formatSourceLabel falls back to the host when there is no path', () => {
  assert.equal(formatSourceLabel('https://www.example.com/'), 'example.com')
})

test('formatSourceLabel returns the raw string when the URL is invalid', () => {
  assert.equal(formatSourceLabel('not a url'), 'not a url')
})

test('shortenSourcePath keeps short paths and trims long ones', () => {
  assert.equal(shortenSourcePath('/chevrolet/s10/parts.html'), 'chevrolet/s10/parts.html')
  assert.equal(shortenSourcePath('/'), '')
  const long = `/${'dir/'.repeat(8)}final-name`
  assert.equal(shortenSourcePath(long), 'final-name')
})
