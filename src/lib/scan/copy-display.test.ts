import assert from 'node:assert/strict'
import test from 'node:test'
import { SCAN_IDLE_INTRO_COPY } from '@/lib/scan/visitor-session'
import { displayStoredAllCaps } from '@/lib/scan/copy-display'

test('displayStoredAllCaps sentence-cases idle intro without altering stored copy', () => {
  assert.match(SCAN_IDLE_INTRO_COPY, /THOUSANDS OF PHOTOS/)
  const shown = displayStoredAllCaps(SCAN_IDLE_INTRO_COPY)
  assert.match(shown, /^This model was trained/)
  assert.match(shown, /catalog\. It runs/)
  assert.match(shown, /permission\.$/)
  assert.doesNotMatch(shown, /^THIS /)
})

test('displayStoredAllCaps sentence-cases consent heading', () => {
  const shown = displayStoredAllCaps('CAN WE USE THESE RESULTS TO IMPROVE?')
  assert.equal(shown, 'Can we use these results to improve?')
})