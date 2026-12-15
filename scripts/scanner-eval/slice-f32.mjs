// Copy row ranges from a combined float32 embedding file.
import { readFile, writeFile } from 'node:fs/promises'

const [src, out, start, count] = process.argv.slice(2)
const dims = 768
const buf = await readFile(src)
const f32 = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4)
const begin = Number(start) * dims
const end = (Number(start) + Number(count)) * dims
const slice = f32.slice(begin, end)
await writeFile(out, Buffer.from(slice.buffer, slice.byteOffset, slice.byteLength))