// One Commons search per catalog slug; writes commons-pins.json for fetch-commons-eval.mjs
// Run locally with patience (rate limits): node scripts/scanner-eval/discover-commons-pins.mjs
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const TERMS = JSON.parse(await readFile(path.join(ROOT, 'scripts/scanner-eval/slug-search-terms.json'), 'utf8'))
const OUT = path.join(ROOT, 'scripts/scanner-eval/commons-pins.json')
const API = 'https://commons.wikimedia.org/w/api.php'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function api(params, attempt = 0) {
  const url = `${API}?${new URLSearchParams({ format: 'json', origin: '*', ...params })}`
  const res = await fetch(url, {
    headers: { 'user-agent': 'compactpickup-scanner-eval/1.0 (github.com/jakedcl/compactpickup)' },
  })
  if (res.status === 429 && attempt < 6) {
    const wait = 15000 * (attempt + 1)
    console.error(`429, waiting ${wait / 1000}s…`)
    await sleep(wait)
    return api(params, attempt + 1)
  }
  if (!res.ok) throw new Error(`commons ${res.status}`)
  return res.json()
}

const pins = {}
for (const [slug, query] of Object.entries(TERMS)) {
  const q = String(query).split(' OR ')[0]
  console.error(`search ${slug}: ${q}`)
  try {
    const data = await api({
      action: 'query',
      list: 'search',
      srsearch: `filetype:bitmap ${q}`,
      srnamespace: '6',
      srlimit: '6',
    })
    pins[slug] = (data.query?.search ?? []).map((r) => r.title.replace(/^File:/, ''))
  } catch (e) {
    console.error('failed', slug, e.message)
    pins[slug] = []
  }
  await sleep(4000)
}

await writeFile(OUT, `${JSON.stringify(pins, null, 2)}\n`)
console.error(`wrote ${OUT}`)