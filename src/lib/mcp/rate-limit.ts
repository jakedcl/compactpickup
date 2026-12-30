import { rateSubject, windowStart } from '@/lib/binder/scan'

export const MCP_WINDOW_LIMIT = 80
export const MCP_WINDOW_SECONDS = 10 * 60
export const MCP_HOUR_LIMIT = 400
export const MCP_HOUR_WINDOW_SECONDS = 60 * 60

export const MCP_RATE_MESSAGE =
  'Too many catalog requests from this network. Wait a few minutes and try again.'

type BucketKey = string

export type McpRateStore = Map<BucketKey, number>

let store: McpRateStore = new Map()

export function resetMcpRateStoreForTests(): void {
  store = new Map()
}

export function setMcpRateStoreForTests(next: McpRateStore): void {
  store = next
}

function bucketKey(subject: string, route: 'mcp' | 'mcp-hour', windowMs: number): BucketKey {
  return `${subject}:${route}:${windowMs}`
}

/**
 * Fixed-window per-IP counter (in-memory). Mirrors scanner bucket timing without Neon.
 */
export function takeMcpRateSlot(
  subject: string,
  route: 'mcp' | 'mcp-hour',
  limit: number,
  windowSeconds: number,
  nowMs: number,
  backing: McpRateStore = store,
): boolean {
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