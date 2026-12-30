import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MCP_HOUR_WINDOW_SECONDS,
  MCP_WINDOW_LIMIT,
  MCP_WINDOW_SECONDS,
  checkMcpRateLimit,
  pruneMcpRateStore,
  resetMcpRateStoreForTests,
  takeMcpRateSlot,
} from '@/lib/mcp/rate-limit'
import { windowStart } from '@/lib/binder/scan'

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

test('pruneMcpRateStore drops expired windows and keeps the active bucket', () => {
  const backing = new Map<string, number>()
  const oldTen = windowStart(1_700_000_000_000, MCP_WINDOW_SECONDS).getTime()
  const oldHour = windowStart(1_700_000_000_000, MCP_HOUR_WINDOW_SECONDS).getTime()
  backing.set(`203.0.113.1:mcp:${oldTen}`, 40)
  backing.set(`203.0.113.1:mcp-hour:${oldHour}`, 100)

  const now = 1_700_000_000_000 + MCP_HOUR_WINDOW_SECONDS * 1000 + 1_000
  const removed = pruneMcpRateStore(now, backing)
  assert.equal(removed, 2)
  assert.equal(backing.size, 0)

  takeMcpRateSlot('203.0.113.1', 'mcp', MCP_WINDOW_LIMIT, MCP_WINDOW_SECONDS, now, backing)
  assert.equal(backing.size, 1)
  pruneMcpRateStore(now, backing)
  assert.equal(backing.size, 1)
})

test('takeMcpRateSlot prunes expired buckets before counting', () => {
  const backing = new Map<string, number>()
  const oldMs = windowStart(1_000, MCP_WINDOW_SECONDS).getTime()
  backing.set(`10.0.0.1:mcp:${oldMs}`, 99)
  const now = 1_000 + MCP_WINDOW_SECONDS * 1000 + 1
  takeMcpRateSlot('10.0.0.1', 'mcp', 10, MCP_WINDOW_SECONDS, now, backing)
  assert.equal(backing.has(`10.0.0.1:mcp:${oldMs}`), false)
  assert.equal(backing.size, 1)
})