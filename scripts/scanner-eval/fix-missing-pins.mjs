// One search per missing slug; append verified File: titles to commons-pins-overrides.json
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const TERMS = JSON.parse(await readFile(path.join(ROOT, 'scripts/scanner-eval/slug-search-terms.json'), 'utf8'))
const MANIFEST = JSON.parse(await readFile(path.join(ROOT, 'data/scanner-eval/public/manifest.json'), 'utf8'))
const OVERRIDES_PATH = path.join(ROOT, 'scripts/scanner-eval/commons-pins-overrides.json')
const overrides = JSON.parse(await readFile(OVERRIDES_PATH, 'utf8'))
const missing = MANIFEST.slugsMissing ?? []
const API = 'https://commons.wikimedia.org/w/api.php'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function search(query) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const url = `${API}?${new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: `filetype:bitmap ${query}`,
      srnamespace: '6',
      srlimit: '5',
      format: 'json',
      origin: '*',
    })}`
    const res = await fetch(url, {
      headers: { 'user-agent': 'compactpickup-scanner-eval/1.0 (github.com/jakedcl/compactpickup)' },
    })
    if (res.status === 429) {
      await sleep(15000 * (attempt + 1))
      continue
    }
    const data = await res.json()
    return (data.query?.search ?? []).map((r) => r.title.replace(/^File:/, ''))
  }
  return []
}

for (const slug of missing) {
  const q = String(TERMS[slug]).split(' OR ')[0]
  console.error(slug, q)
  const files = await search(q)
  if (files.length) overrides[slug] = [...new Set([...(overrides[slug] ?? []), ...files.slice(0, 3)])]
  await sleep(5000)
}

await writeFile(OVERRIDES_PATH, `${JSON.stringify(overrides, null, 2)}\n`)
console.error('updated overrides for', missing.length, 'slugs')