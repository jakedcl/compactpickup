import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isPrimaryNavActive } from '@/lib/site-nav'

test('Makers is active only on / with makers hash after mount', () => {
  assert.equal(isPrimaryNavActive('/', null, '/#makers'), false)
  assert.equal(isPrimaryNavActive('/', 'makers', '/#makers'), true)
  assert.equal(isPrimaryNavActive('/', 'other', '/#makers'), false)
  assert.equal(isPrimaryNavActive('/browse', 'makers', '/#makers'), false)
})

test('Browse and scan match pathname', () => {
  assert.equal(isPrimaryNavActive('/browse', null, '/browse'), true)
  assert.equal(isPrimaryNavActive('/scan', null, '/scan'), true)
  assert.equal(isPrimaryNavActive('/scan/live', null, '/scan'), true)
})