// Build dev/holdout list files from data/scanner-eval/public/manifest.json
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const manifest = JSON.parse(await readFile(path.join(ROOT, 'data/scanner-eval/public/manifest.json'), 'utf8'))
const work = path.join(ROOT, 'data/scanner-eval/.work')
await mkdir(work, { recursive: true })

function lines(split) {
  const rows = manifest.entries.filter((e) => e.split === split)
  const paths = rows.map((e) => path.join('data/scanner-eval/public', e.file))
  const labels = rows.map((e) => e.truckSlug)
  return { paths, labels }
}

const devRows = manifest.entries.filter((e) => e.split === 'dev')
const holdRows = manifest.entries.filter((e) => e.split === 'holdout')
const all = [...devRows, ...holdRows].map((e) => ({
  path: path.join('data/scanner-eval/public', e.file),
  label: e.truckSlug,
  split: e.split,
}))

await writeFile(path.join(work, 'all.list.txt'), `${all.map((r) => r.path).join('\n')}\n`)
await writeFile(path.join(work, 'all_labels.txt'), `${all.map((r) => r.label).join('\n')}\n`)

for (const split of ['dev', 'holdout']) {
  const rows = all.filter((r) => r.split === split)
  const list = rows.map((r) => r.path).join('\n')
  await writeFile(path.join(work, `${split}.list.txt`), `${list}\n`)
  await writeFile(path.join(work, `${split}_labels.txt`), `${rows.map((r) => r.label).join('\n')}\n`)
  // slice all.f32 after embed — handled below by separate embed per split in CI? 
  // run-public-eval embeds all then we'd need slice script
}

console.error(`lists: ${all.length} total, dev ${lines('dev').paths.length}, holdout ${lines('holdout').paths.length}`)