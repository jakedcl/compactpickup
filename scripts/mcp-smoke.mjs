/**
 * Smoke-test the catalog MCP endpoint (local prod server or preview URL).
 * Usage: node scripts/mcp-smoke.mjs [baseUrl]
 */
const base = (process.argv[2] ?? 'http://127.0.0.1:3000').replace(/\/$/, '')
const endpoint = `${base}/api/mcp`

let id = 0

async function post(body) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok && res.status !== 202) {
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 500)}`)
  }
  if (!text.trim()) return null
  try {
    return JSON.parse(text)
  } catch {
    const line = text.split('\n').find((row) => row.startsWith('data:'))
    if (line) return JSON.parse(line.slice(5).trim())
    throw new Error(`Non-JSON response: ${text.slice(0, 500)}`)
  }
}

async function rpc(method, params) {
  const nextId = ++id
  return post({ jsonrpc: '2.0', method, params, id: nextId })
}

async function smokeGetNotCached() {
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: { Accept: 'application/json, text/event-stream' },
  })
  const cacheControl = res.headers.get('cache-control') ?? '(none)'
  const vercelCache = res.headers.get('x-vercel-cache') ?? '(none)'
  console.log(`GET /api/mcp: status=${res.status} cache-control=${cacheControl} x-vercel-cache=${vercelCache}`)
  if (res.status === 304) {
    throw new Error('GET returned 304 — response may be cached')
  }
  const publicCache = /\bmax-age=\d+/i.test(cacheControl) && !/\b(no-store|no-cache|private)\b/i.test(cacheControl)
  if (publicCache) {
    throw new Error(`GET cache-control looks publicly cacheable: ${cacheControl}`)
  }
}

async function main() {
  await smokeGetNotCached()

  await rpc('initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'mcp-smoke', version: '1.0.0' },
  })
  await post({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} })

  const listed = await rpc('tools/list', {})
  const names = (listed.result?.tools ?? []).map((tool) => tool.name).sort()
  console.log('tools:', names.join(', '))

  const calls = [
    ['list_makers', {}],
    ['search_trucks', { query: 'toyota', limit: 3 }],
    ['get_truck', { slug: 'subaru-brat' }],
    ['compare_trucks', { slugs: ['subaru-brat', 't100'] }],
    ['maker_timeline', { maker: 'toyota' }],
  ]

  for (const [name, args] of calls) {
    const out = await rpc('tools/call', { name, arguments: args })
  const text = out.result?.content?.find((c) => c.type === 'text')?.text
    if (!text) throw new Error(`${name}: missing text content`)
    const parsed = JSON.parse(text)
    console.log(`${name}: ok (${JSON.stringify(parsed).length} bytes json)`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})