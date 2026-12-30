import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MCP_WINDOW_LIMIT,
  checkMcpRateLimit,
  resetMcpRateStoreForTests,
  takeMcpRateSlot,
} from '@/lib/mcp/rate-limit'

test('takeMcpRateSlot allows up to the limit per window', () => {
  resetMcpRateStoreForTests()
  const now = 1_700_000_000_000
  for (let i = 0; i < MCP_WINDOW_LIMIT; i += 1) {
    assert.equal(takeMcpRateSlot('1.2.3.4', 'mcp', MCP_WINDOW_LIMIT, 600, now), true)
  }
  assert.equal(takeMcpRateSlot('1.2.3.4', 'mcp', MCP_WINDOW_LIMIT, 600, now), false)
})

test('checkMcpRateLimit returns 429 after ten-minute ceiling', () => {
  resetMcpRateStoreForTests()
  const now = 1_700_000_000_000
  for (let i = 0; i < MCP_WINDOW_LIMIT; i += 1) {
    const result = checkMcpRateLimit('203.0.113.10', now)
    assert.equal(result.ok, true)
  }
  const blocked = checkMcpRateLimit('203.0.113.10', now)
  assert.equal(blocked.ok, false)
  if (!blocked.ok) assert.equal(blocked.status, 429)
})