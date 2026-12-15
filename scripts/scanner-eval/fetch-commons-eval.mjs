// Curate and download openly licensed eval photos from Wikimedia Commons.
//
//   node scripts/scanner-eval/fetch-commons-eval.mjs [--refresh]
//
// Reads slug-search-terms.json, searches Commons, verifies licenses, writes
// data/scanner-eval/public/manifest.json and data/scanner-eval/public/images/*.jpg
import { createHash } from 'node:crypto'
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const PUBLIC_DIR = path.join(ROOT, 'data/scanner-eval/public')
const IMG_DIR = path.join(PUBLIC_DIR, 'images')
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'manifest.json')
const TERMS_PATH = path.join(ROOT, 'scripts/scanner-eval/slug-search-terms.json')
const TARGET = 100
const MAX_PER_SLUG_PASS1 = 2
const MAX_PER_SLUG_PASS2 = 3
const API = 'https://commons.wikimedia.org/w/api.php'
const PINS_PATH = path.join(ROOT, 'scripts/scanner-eval/commons-pins.json')
const REQUEST_GAP_MS = 2500

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const ALLOWED = [
  /public domain/i,
  /^cc0/i,
  /^cc-?by-?sa/i,
  /^cc-?by$/i,
  /^cc-?by /i,
  /creative commons attribution/i,
  /creativecommons\.org\/publicdomain/i,
  /creativecommons\.org\/licenses\/by\//i,
  /creativecommons\.org\/licenses\/by-sa\//i,
  /creativecommons\.org\/zero\//i,
]

function licenseOk(shortName, licenseUrl) {
  const blob = `${shortName ?? ''} ${licenseUrl ?? ''}`
  if (!blob.trim()) return false
  if (/nc|noncommercial|nd|no derivatives|all rights|copyrighted|fair use/i.test(blob)) return false
  return ALLOWED.some((re) => re.test(blob))
}

async function api(params, attempt = 0) {
  const url = `${API}?${new URLSearchParams({ format: 'json', origin: '*', ...params })}`
  const res = await fetch(url, {
    headers: { 'user-agent': 'compactpickup-scanner-eval/1.0 (github.com/jakedcl/compactpickup)' },
  })
  if (res.status === 429 && attempt < 8) {
    await sleep(10000 * (attempt + 1))
    return api(params, attempt + 1)
  }
  if (!res.ok) throw new Error(`commons ${res.status}`)
  await sleep(REQUEST_GAP_MS)
  return res.json()
}

async function searchFiles(query, limit = 12) {
  const data = await api({
    action: 'query',
    list: 'search',
    srsearch: `filetype:bitmap ${query}`,
    srnamespace: '6',
    srlimit: String(limit),
  })
  return (data.query?.search ?? []).map((r) => r.title.replace(/^File:/, ''))
}

async function fileMetadata(fileTitle) {
  const data = await api({
    action: 'query',
    titles: `File:${fileTitle}`,
    prop: 'imageinfo',
    iiprop: 'url|extmetadata|mime|size',
    iiurlwidth: '1280',
  })
  const pages = data.query?.pages ?? {}
  const page = Object.values(pages)[0]
  if (!page || 'missing' in page) return null
  const info = page.imageinfo?.[0]
  if (!info?.url) return null
  const meta = info.extmetadata ?? {}
  const short = meta.LicenseShortName?.value?.replace(/<[^>]+>/g, '').trim() ?? ''
  const licenseUrl = meta.LicenseUrl?.value?.replace(/<[^>]+>/g, '').trim() ?? ''
  if (!licenseOk(short, licenseUrl)) return null
  const mime = info.mime ?? ''
  if (!/^image\/(jpeg|png|webp)$/i.test(mime)) return null
  if ((info.size ?? 0) > 12 * 1024 * 1024) return null
  const artist = meta.Artist?.value?.replace(/<[^>]+>/g, '').trim() || meta.Credit?.value?.replace(/<[^>]+>/g, '').trim() || 'See Wikimedia Commons'
  return {
    fileTitle,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileTitle.replace(/ /g, '_'))}`,
    downloadUrl: info.thumburl || info.url,
    originalUrl: info.url,
    license: short,
    licenseUrl: licenseUrl || undefined,
    author: artist.slice(0, 240),
  }
}

function idFor(slug, fileTitle) {
  const h = createHash('sha256').update(`${slug}:${fileTitle}`).digest('hex').slice(0, 12)
  return `${slug}--${h}`
}

function splitOf(id) {
  const hex = createHash('sha256').update(id).digest()
  return hex[0] % 5 === 0 ? 'holdout' : 'dev'
}

async function downloadResize(url, dest) {
  const res = await fetch(url, { headers: { 'user-agent': 'compactpickup-scanner-eval/1.0' } })
  if (!res.ok) throw new Error(`download ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const out = await sharp(buf)
    .rotate()
    .resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer()
  await writeFile(dest, out)
  return createHash('sha256').update(out).digest('hex')
}

const terms = JSON.parse(await readFile(TERMS_PATH, 'utf8'))
const pinsBase = JSON.parse(await readFile(PINS_PATH, 'utf8').catch(() => '{}'))
const pinOverrides = JSON.parse(
  await readFile(path.join(ROOT, 'scripts/scanner-eval/commons-pins-overrides.json'), 'utf8').catch(() => '{}'),
)
const pins = { ...pinsBase }
for (const [slug, files] of Object.entries(pinOverrides)) {
  pins[slug] = [...new Set([...(pins[slug] ?? []), ...files])]
}
const slugs = Object.keys(terms)

let entries = []
try {
  const prev = JSON.parse(await readFile(MANIFEST_PATH, 'utf8'))
  entries = prev.entries ?? []
} catch {
  /* fresh */
}
const usedFiles = new Set(entries.map((e) => e.commonsFile))

async function ingestFile(slug, fileTitle) {
  if (usedFiles.has(fileTitle)) return false
  let meta
  try {
    meta = await fileMetadata(fileTitle)
  } catch {
    return false
  }
  if (!meta) return false
  const id = idFor(slug, fileTitle)
  const rel = path.join('images', `${id}.jpg`)
  const abs = path.join(PUBLIC_DIR, rel)
  let sha256
  try {
    await mkdir(IMG_DIR, { recursive: true })
    try {
      await access(abs)
      sha256 = createHash('sha256').update(await readFile(abs)).digest('hex')
    } catch {
      sha256 = await downloadResize(meta.downloadUrl, abs)
    }
  } catch (e) {
    console.error('skip', fileTitle, e.message)
    return false
  }
  usedFiles.add(fileTitle)
  entries.push({
    id,
    truckSlug: slug,
    split: splitOf(id),
    file: rel.replace(/\\/g, '/'),
    commonsFile: fileTitle,
    sourceUrl: meta.sourceUrl,
    originalUrl: meta.originalUrl,
    license: meta.license,
    licenseUrl: meta.licenseUrl,
    author: meta.author,
    attribution: `${meta.fileTitle} / ${meta.author} / ${meta.license} / via Wikimedia Commons`,
    sha256,
  })
  console.error(`+ ${slug} ${id} (${entries.length})`)
  return true
}

async function trySlug(slug, maxCount) {
  const have = entries.filter((e) => e.truckSlug === slug).length
  if (have >= maxCount) return
  const pinned = pins[slug] ?? []
  const queries = String(terms[slug]).split(' OR ').map((s) => s.trim())
  const fileLists = pinned.length
    ? [pinned]
    : await Promise.all(
        queries.map(async (query) => {
          try {
            return await searchFiles(query)
          } catch (e) {
            console.error('search failed', slug, e.message)
            return []
          }
        }),
      )
  const files = [...new Set(fileLists.flat())]
  for (const fileTitle of files) {
    if (entries.filter((e) => e.truckSlug === slug).length >= maxCount) break
    await ingestFile(slug, fileTitle)
  }
}

const only = process.env.FETCH_SLUGS_ONLY?.split(',').filter(Boolean)
const workSlugs = only?.length ? slugs.filter((s) => only.includes(s)) : slugs

for (const slug of workSlugs) await trySlug(slug, MAX_PER_SLUG_PASS1)

let round = 0
while (entries.length < TARGET && round < 4) {
  round += 1
  for (const slug of workSlugs) {
    if (entries.length >= TARGET) break
    await trySlug(slug, MAX_PER_SLUG_PASS2)
  }
}

const covered = new Set(entries.map((e) => e.truckSlug))
const missing = slugs.filter((s) => !covered.has(s))

const manifest = {
  version: 1,
  curatedAt: new Date().toISOString().slice(0, 10),
  source: 'Wikimedia Commons',
  splitRule:
    'Each photo id is sha256(slug + commons filename). Holdout when the first byte of sha256(id) is divisible by 5 (~20%). Reproducible; do not hand-pick holdout.',
  photoCount: entries.length,
  slugsCovered: covered.size,
  slugsMissing: missing,
  entries,
}

await mkdir(PUBLIC_DIR, { recursive: true })
await writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`)
console.error(`manifest: ${entries.length} photos, ${covered.size}/${slugs.length} slugs, missing: ${missing.join(', ') || 'none'}`)
if (missing.length) {
  console.error('warning: missing slugs', missing.length)
  process.exitCode = 1
}
if (entries.length < 90) {
  console.error(`warning: only ${entries.length} photos (target ${TARGET})`)
}