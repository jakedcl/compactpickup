// List Commons category members (no search API) → commons-pins.json
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const MAP = JSON.parse(await readFile(path.join(ROOT, 'scripts/scanner-eval/slug-commons-categories.json'), 'utf8'))
const OUT = path.join(ROOT, 'scripts/scanner-eval/commons-pins.json')
const API = 'https://commons.wikimedia.org/w/api.php'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function api(params, attempt = 0) {
  const url = `${API}?${new URLSearchParams({ format: 'json', origin: '*', ...params })}`
  const res = await fetch(url, {
    headers: { 'user-agent': 'compactpickup-scanner-eval/1.0 (github.com/jakedcl/compactpickup)' },
  })
  if (res.status === 429 && attempt < 5) {
    await sleep(20000 * (attempt + 1))
    return api(params, attempt + 1)
  }
  if (!res.ok) throw new Error(String(res.status))
  return res.json()
}

async function members(category, limit = 8) {
  const data = await api({
    action: 'query',
    list: 'categorymembers',
    cmtitle: category,
    cmtype: 'file',
    cmlimit: String(limit),
  })
  return (data.query?.categorymembers ?? []).map((m) => m.title.replace(/^File:/, ''))
}

const pins = {}
for (const [slug, category] of Object.entries(MAP)) {
  console.error(slug, category)
  try {
    pins[slug] = await members(category)
    if (!pins[slug].length) {
      // fallback: parent search category name only
      const short = category.replace(/^Category:/, '')
      pins[slug] = await members(`Category:${short.split('(')[0].trim()}`)
    }
  } catch (e) {
    console.error('fail', slug, e.message)
    pins[slug] = []
  }
  await sleep(3500)
}

await writeFile(OUT, `${JSON.stringify(pins, null, 2)}\n`)
const empty = Object.entries(pins).filter(([, v]) => !v.length).map(([k]) => k)
console.error(`done; empty: ${empty.join(', ') || 'none'}`)