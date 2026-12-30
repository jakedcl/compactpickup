import { rateSubject, windowStart } from '@/lib/binder/scan'

export const MCP_WINDOW_LIMIT = 80
export const MCP_WINDOW_SECONDS = 10 * 60
export const MCP_HOUR_LIMIT = 400
export const MCP_HOUR_WINDOW_SECONDS = 60 * 60

/** Drop stale bucket keys if the map grows past this (after expired-window prune). */
export const MCP_RATE_STORE_MAX_KEYS = 8_192

export const MCP_RATE_MESSAGE =
  'Too many catalog requests from this network. Wait a few minutes and try again.'

type BucketKey = string
type McpRateRoute = 'mcp' | 'mcp-hour'

export type McpRateStore = Map<BucketKey, number>

let store: McpRateStore = new Map()

export function resetMcpRateStoreForTests(): void {
  store = new Map()
}

export function setMcpRateStoreForTests(next: McpRateStore): void {
  store = next
}

export function mcpRateStoreSizeForTests(): number {
  return store.size
}

function bucketKey(subject: string, route: McpRateRoute, windowMs: number): BucketKey {
  return `${subject}:${route}:${windowMs}`
}

const KEY_TAIL = /:(mcp-hour|mcp):(\d+)$/

function windowSecondsForRoute(route: McpRateRoute): number {
  return route === 'mcp-hour' ? MCP_HOUR_WINDOW_SECONDS : MCP_WINDOW_SECONDS
}

/** Remove bucket keys whose fixed window ended before now. */
export function pruneMcpRateStore(nowMs: number, backing: McpRateStore = store): number {
  let removed = 0
  for (const key of backing.keys()) {
    const match = key.match(KEY_TAIL)
    if (!match) {
      backing.delete(key)
      removed += 1
      continue
    }
    const route = match[1] as McpRateRoute
    const windowMs = Number(match[2])
    const windowEnd = windowMs + windowSecondsForRoute(route) * 1000
    if (windowEnd <= nowMs) {
      backing.delete(key)
      removed += 1
    }
  }
  return removed
}

function maybePruneMcpRateStore(nowMs: number, backing: McpRateStore): void {
  const shouldPrune = backing.size > MCP_RATE_STORE_MAX_KEYS || backing.size > 0
  if (!shouldPrune) return
  pruneMcpRateStore(nowMs, backing)
  if (backing.size > MCP_RATE_STORE_MAX_KEYS) {
    for (const key of backing.keys()) {
      backing.delete(key)
      if (backing.size <= MCP_RATE_STORE_MAX_KEYS) break
    }
  }
}

/**
 * Fixed-window per-IP counter (in-memory). Mirrors scanner bucket timing without Neon.
 */
export function takeMcpRateSlot(
  subject: string,
  route: McpRateRoute,
  limit: number,
  windowSeconds: number,
  nowMs: number,
  backing: McpRateStore = store,
): boolean {
  maybePruneMcpRateStore(nowMs, backing)
  const windowMs = windowStart(nowMs, windowSeconds).getTime()
  const key = bucketKey(subject, route, windowMs)
  const hits = (backing.get(key) ?? 0) + 1
  backing.set(key, hits)
  return hits <= limit
}

export type McpRateCheck =
  | { ok: true; subject: string }
  | { ok: false; status: 429; message: string }

export function checkMcpRateLimit(ip: string | null, nowMs = Date.now()): McpRateCheck {
  const subject = rateSubject(ip)
  const tenOk = takeMcpRateSlot(subject, 'mcp', MCP_WINDOW_LIMIT, MCP_WINDOW_SECONDS, nowMs)
  if (!tenOk) {
    return { ok: false, status: 429, message: MCP_RATE_MESSAGE }
  }
  const hourOk = takeMcpRateSlot(subject, 'mcp-hour', MCP_HOUR_LIMIT, MCP_HOUR_WINDOW_SECONDS, nowMs)
  if (!hourOk) {
    return { ok: false, status: 429, message: 'Too many catalog requests this hour. Try again later.' }
  }
  return { ok: true, subject }
}