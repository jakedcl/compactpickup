// Verify File: titles exist on Commons (no search API).

const candidates = process.argv.slice(2)
const API = 'https://commons.wikimedia.org/w/api.php'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function exists(title) {
  const url = `${API}?${new URLSearchParams({
    action: 'query',
    titles: `File:${title}`,
    format: 'json',
    origin: '*',
  })}`
  const res = await fetch(url, {
    headers: { 'user-agent': 'compactpickup-scanner-eval/1.0 (github.com/jakedcl/compactpickup)' },
  })
  const data = await res.json()
  const page = Object.values(data.query?.pages ?? {})[0]
  return Boolean(page && !('missing' in page))
}

for (const title of candidates) {
  const ok = await exists(title)
  console.log(ok ? 'OK' : 'NO', title)
  await sleep(800)
}