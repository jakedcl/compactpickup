// Export approved SigLIP fingerprints from Neon for offline eval (no photos).
//
//   DATABASE_URL=… node scripts/scanner-eval/export-db-embeddings.mjs <out-dir>
//
// Writes db_labels.txt, db.f32, makes.json, and manifest.json (pipeline + row count).
import { writeFile, mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const outDir = process.argv[2]
if (!outDir) {
  console.error('usage: DATABASE_URL=… node scripts/scanner-eval/export-db-embeddings.mjs <out-dir>')
  process.exit(1)
}
const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  console.error('DATABASE_URL is required')
  process.exit(1)
}

function parseVector(text) {
  const inner = text.replace(/^\[/, '').replace(/\]$/, '')
  const nums = inner.split(',').map((s) => Number(s.trim()))
  if (nums.length !== 768 || nums.some((n) => !Number.isFinite(n))) {
    throw new Error(`bad vector length ${nums.length}`)
  }
  return nums
}

const client = new pg.Client({ connectionString: databaseUrl })
await client.connect()
const { rows } = await client.query(`
  select truck_slug, embedding_siglip::text as emb
  from photos
  where status = 'approved' and embedding_siglip is not null and truck_id is not null
  order by id
`)
await client.end()

const makesPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../data/scanner-eval/reference/truck-makes.json')
const truckMakes = JSON.parse(await readFile(makesPath, 'utf8'))

const labels = []
const vectors = new Float32Array(rows.length * 768)
for (let i = 0; i < rows.length; i += 1) {
  const row = rows[i]
  labels.push(row.truck_slug)
  const vec = parseVector(row.emb)
  vectors.set(vec, i * 768)
}

await mkdir(outDir, { recursive: true })
await writeFile(path.join(outDir, 'db_labels.txt'), `${labels.join('\n')}\n`)
await writeFile(path.join(outDir, 'db.f32'), Buffer.from(vectors.buffer))
await writeFile(path.join(outDir, 'makes.json'), `${JSON.stringify(truckMakes, null, 2)}\n`)
await writeFile(
  path.join(outDir, 'manifest.json'),
  `${JSON.stringify({ rows: rows.length, dims: 768, exportedAt: new Date().toISOString().slice(0, 10) }, null, 2)}\n`,
)
console.error(`exported ${rows.length} vectors to ${outDir}`)