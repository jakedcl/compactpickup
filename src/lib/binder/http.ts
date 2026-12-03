const IP_MAX_LEN = 128

function firstHeaderValue(request: Request, name: string): string | null {
  const value = request.headers.get(name)?.split(',')[0]?.trim()
  return value || null
}

function rightmostHeaderValue(request: Request, name: string): string | null {
  const parts = request.headers
    .get(name)
    ?.split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  const value = parts?.[parts.length - 1]
  return value || null
}

/**
 * Client address for rate limits.
 * On Vercel, x-vercel-forwarded-for and x-real-ip are set by the platform.
 * Leftmost X-Forwarded-For is client-supplied and is never trusted.
 * If only X-Forwarded-For is present, use the rightmost value, which the
 * nearest proxy would have appended.
 */
export function clientIp(request: Request): string | null {
  const trusted =
    firstHeaderValue(request, 'x-vercel-forwarded-for') || firstHeaderValue(request, 'x-real-ip')
  const raw = trusted || rightmostHeaderValue(request, 'x-forwarded-for') || ''
  if (!raw) return null
  return raw.slice(0, IP_MAX_LEN)
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = (await request.json()) as unknown
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    return value as Record<string, unknown>
  } catch {
    return null
  }
}

export function stringField(body: Record<string, unknown>, key: string): string {
  const value = body[key]
  return typeof value === 'string' ? value : ''
}
