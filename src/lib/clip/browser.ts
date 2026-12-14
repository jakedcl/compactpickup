'use client'

import { SCAN_EMBEDDING_DIM, l2Normalize } from '@/lib/binder/clip'
import { paddedCropNorm, pickVehicleBox, type NormDetection } from '@/lib/clip/crop-select'
import { fitCanvasLongEdge } from '@/lib/clip/crop-canvas'
import { postProcessDfineDetections } from '@/lib/clip/dfine-post'
import {
  DETECT_SCORE_THRESHOLD,
  DFINE_BROWSER_DTYPE,
  DFINE_BROWSER_MODEL,
  EMBED_MODEL,
  EMBED_PIPELINE,
  SIGLIP_BROWSER_DTYPE,
  SIGLIP_BROWSER_MODEL,
  WORK_MAX_EDGE,
} from '@/lib/clip/pipeline'

/**
 * Canonical vision extractor for the public scanner and the review tools.
 * Both sides must import embedImage from this file so stored fingerprints
 * and visitor fingerprints stay in one space.
 *
 * Pipeline: D-FINE nano (vehicle box, 15% pad) → SigLIP2-base q4 pooler (768-d).
 * Scanner may call preparePhotoCrop once, then embedPrepared on Scan (no second detect).
 */
export { EMBED_MODEL, EMBED_PIPELINE }
export const SIGLIP_BROWSER_DTYPE_EXPORT = SIGLIP_BROWSER_DTYPE
/** @deprecated Use SIGLIP_BROWSER_MODEL from pipeline.ts */
export const CLIP_BROWSER_MODEL = SIGLIP_BROWSER_MODEL
/** @deprecated Use SIGLIP_BROWSER_DTYPE from pipeline.ts */
export const CLIP_BROWSER_DTYPE = SIGLIP_BROWSER_DTYPE

const MAX_EDGE = 768

export type ClipErrorCode = 'photo' | 'model' | 'runtime'

export class ClipError extends Error {
  readonly code: ClipErrorCode

  constructor(code: ClipErrorCode, message: string) {
    super(message)
    this.name = 'ClipError'
    this.code = code
  }
}

/** transformers.js progress_callback payload. progress is 0–100 when present. */
export type ClipProgress = {
  status: 'initiate' | 'download' | 'progress' | 'progress_total' | 'done' | 'ready' | string
  name?: string
  file?: string
  progress?: number
  loaded?: number
  total?: number
}

export type NormRect = { x0: number; y0: number; x1: number; y1: number }

/** What the crop step did. Display only: nothing here feeds the fingerprint. */
export type CropInfo = {
  /** Detector pick before padding (0–1 of the working photo), or null when no vehicle passed the rule. */
  detection: (NormRect & { label: string; score: number }) | null
  /** Padded crop rectangle (0–1 of the working photo), or null when the whole photo was used. */
  rect: NormRect | null
  /** Boxes of any class the detector returned at or above the score cutoff. */
  detectionCount: number
  /** Working photo size in pixels (long edge capped at 1600). */
  sourceWidth: number
  sourceHeight: number
  /** Milliseconds spent loading the detector (first use) plus detecting. */
  detectMs: number
}

export type PreparedPhoto = {
  /** Cropped truck or full frame at working resolution (preview). */
  previewCanvas: HTMLCanvasElement
  /** Input to SigLIP (long edge ≤ 768). */
  embedCanvas: HTMLCanvasElement
  crop: CropInfo
}

type RawImageFactory = {
  fromCanvas: (canvas: HTMLCanvasElement | OffscreenCanvas) => unknown
}

type SiglipSession = {
  RawImage: RawImageFactory
  processor: (image: unknown) => Promise<unknown>
  model: (inputs: unknown) => Promise<unknown>
}

type DfineSession = {
  processor: (images: unknown) => Promise<{
    pixel_values: unknown
    pixel_mask?: unknown
  }>
  model: (inputs: unknown) => Promise<unknown>
  id2label: Record<string, string>
}

const progressListeners = new Set<(progress: ClipProgress) => void>()
let siglipPromise: Promise<SiglipSession> | null = null
let dfinePromise: Promise<DfineSession | null> | null = null

function emitProgress(progress: ClipProgress) {
  for (const listener of progressListeners) {
    listener(progress)
  }
}

function poolerOutput(output: unknown): ArrayLike<number> | null {
  if (!output || typeof output !== 'object') return null
  const pooler = (output as { pooler_output?: { data?: ArrayLike<number> } }).pooler_output
  const data = pooler?.data
  if (!data || typeof data.length !== 'number') return null
  return data
}

/** Decode once, honor EXIF orientation, and cap the long edge so big phone photos stay under canvas limits. */
async function workingCanvasFromBlob(input: Blob): Promise<HTMLCanvasElement> {
  if (input.size === 0) throw new ClipError('photo', 'Could not read the photo')
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(input, { imageOrientation: 'from-image' })
  } catch {
    throw new ClipError('photo', 'Could not read the photo')
  }
  try {
    if (bitmap.width < 1 || bitmap.height < 1) throw new ClipError('photo', 'Could not read the photo')
    const scale = Math.min(1, WORK_MAX_EDGE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new ClipError('photo', 'Could not read the photo')
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    bitmap.close()
  }
}

/** Padded vehicle crop, or the whole photo when no vehicle box passed the rule. */
function cropCanvas(source: HTMLCanvasElement, rect: NormRect | null): HTMLCanvasElement {
  if (!rect) return source
  const sx = Math.max(0, Math.floor(rect.x0 * source.width))
  const sy = Math.max(0, Math.floor(rect.y0 * source.height))
  const sw = Math.max(1, Math.min(source.width - sx, Math.ceil(rect.x1 * source.width) - sx))
  const sh = Math.max(1, Math.min(source.height - sy, Math.ceil(rect.y1 * source.height) - sy))
  const cropped = document.createElement('canvas')
  cropped.width = sw
  cropped.height = sh
  const ctx = cropped.getContext('2d', { willReadFrequently: true })
  if (!ctx) return source
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh)
  return cropped
}

/**
 * SigLIP and D-FINE are both served from public/models on this origin, and transformers.js keeps this
 * switch in one global. Both loaders set the same value so they can start together without a race.
 */
function allowSameOriginModels(env: { allowLocalModels: boolean; useBrowserCache: boolean }) {
  env.allowLocalModels = true
  env.useBrowserCache = true
}

function loadSiglipSession(): Promise<SiglipSession> {
  if (!siglipPromise) {
    siglipPromise = (async () => {
      const transformers = await import('@huggingface/transformers')
      const { env, AutoProcessor, SiglipVisionModel, RawImage } = transformers
      allowSameOriginModels(env)
      const wasm = env.backends.onnx.wasm
      if (wasm) wasm.numThreads = 1
      const progress_callback = (progress: ClipProgress) => emitProgress(progress)
      const processor = await AutoProcessor.from_pretrained(SIGLIP_BROWSER_MODEL, { progress_callback })
      const model = await SiglipVisionModel.from_pretrained(SIGLIP_BROWSER_MODEL, {
        dtype: SIGLIP_BROWSER_DTYPE,
        device: 'wasm',
        progress_callback,
      })
      return {
        RawImage,
        processor: (image: unknown) => processor(image),
        model: (inputs: unknown) => model(inputs),
      }
    })().catch((error: unknown) => {
      siglipPromise = null
      throw error
    })
  }
  return siglipPromise
}

function loadDfineSession(): Promise<DfineSession | null> {
  if (dfinePromise === null) {
    dfinePromise = (async () => {
      try {
        const transformers = await import('@huggingface/transformers')
        const { env, AutoProcessor, DFineForObjectDetection } = transformers
        allowSameOriginModels(env)
        const wasm = env.backends.onnx.wasm
        if (wasm) wasm.numThreads = 1
        const progress_callback = (progress: ClipProgress) => emitProgress(progress)
        const processor = await AutoProcessor.from_pretrained(DFINE_BROWSER_MODEL, { progress_callback })
        const model = await DFineForObjectDetection.from_pretrained(DFINE_BROWSER_MODEL, {
          dtype: DFINE_BROWSER_DTYPE,
          device: 'wasm',
          progress_callback,
        })
        const id2label = ((model.config as { id2label?: Record<string, string> }).id2label) ?? {}
        return {
          processor: (images: unknown) => processor(images as Parameters<typeof processor>[0]),
          model: (inputs: unknown) => model(inputs as Parameters<typeof model>[0]),
          id2label,
        }
      } catch {
        // Crop is optional: this scan uses the whole photo, and the next scan retries the download.
        dfinePromise = null
        return null
      }
    })()
  }
  return dfinePromise
}

/** Progress listeners are owned by the exported callers, so SigLIP progress keeps reporting after detection. */
async function detectVehicles(source: HTMLCanvasElement): Promise<NormDetection[]> {
  try {
    const session = await loadDfineSession()
    if (!session) return []
    const transformers = await import('@huggingface/transformers')
    const image = transformers.RawImage.fromCanvas(source)
    const prepared = await session.processor(image)
    const output = await session.model(prepared)
    if (!output || typeof output !== 'object') return []
    const record = output as {
      logits?: { dims: number[]; data: Float32Array }
      pred_boxes?: { dims: number[]; data: Float32Array }
    }
    if (!record.logits || !record.pred_boxes) return []
    return postProcessDfineDetections(
      { logits: record.logits, pred_boxes: record.pred_boxes },
      session.id2label,
      source.width,
      source.height,
      DETECT_SCORE_THRESHOLD,
    )
  } catch {
    return []
  }
}

async function preparePhotoCropFromCanvas(source: HTMLCanvasElement): Promise<PreparedPhoto> {
  const startedAt = performance.now()
  let detections: NormDetection[] = []
  try {
    detections = await detectVehicles(source)
  } catch {
    detections = []
  }
  const detectMs = Math.round(performance.now() - startedAt)
  const picked = pickVehicleBox(detections)
  const rect = picked ? paddedCropNorm(picked) : null
  const cropped = cropCanvas(source, rect)
  const detection = picked
    ? { label: picked.label, score: picked.score, x0: picked.x0, y0: picked.y0, x1: picked.x1, y1: picked.y1 }
    : null
  return {
    previewCanvas: cropped,
    embedCanvas: fitCanvasLongEdge(cropped, MAX_EDGE),
    crop: {
      detection,
      rect,
      detectionCount: detections.length,
      sourceWidth: source.width,
      sourceHeight: source.height,
      detectMs,
    },
  }
}

/** Detect + crop only. Scanner shows previewCanvas; keep embedCanvas for embedPrepared on Scan. */
export async function preparePhotoCrop(
  blob: Blob,
  onProgress?: (progress: ClipProgress) => void,
): Promise<PreparedPhoto> {
  if (typeof document === 'undefined') throw new ClipError('runtime', 'The scanner runs in the browser')
  if (onProgress) progressListeners.add(onProgress)
  try {
    const source = await workingCanvasFromBlob(blob)
    return await preparePhotoCropFromCanvas(source)
  } finally {
    if (onProgress) progressListeners.delete(onProgress)
  }
}

async function embedPreparedInner(prepared: PreparedPhoto): Promise<Float32Array> {
  const session = await loadSiglipSession()
  const image = session.RawImage.fromCanvas(prepared.embedCanvas)
  const inputs = await session.processor(image)
  const output = await session.model(inputs)
  const data = poolerOutput(output)
  if (!data || data.length !== SCAN_EMBEDDING_DIM) {
    throw new ClipError('model', 'Scanner model returned an unexpected fingerprint')
  }
  const normalized = l2Normalize(data)
  if (!normalized) throw new ClipError('model', 'Scanner model returned an empty fingerprint')
  return normalized
}

/** Embed a prepared crop (same canvas as embedImage would use). */
export async function embedPrepared(
  prepared: PreparedPhoto,
  onProgress?: (progress: ClipProgress) => void,
): Promise<Float32Array> {
  if (typeof document === 'undefined') throw new ClipError('runtime', 'The scanner runs in the browser')
  if (onProgress) progressListeners.add(onProgress)
  try {
    return await embedPreparedInner(prepared)
  } finally {
    if (onProgress) progressListeners.delete(onProgress)
  }
}

/** Warm the detector so the first scan does not wait on its download. */
export function prefetchDetector(): void {
  void loadDfineSession().catch(() => {
    /* The first scan retries. */
  })
}

/** Warm the SigLIP weights after crop so Scan can start the fingerprint sooner. */
export function prefetchSiglip(): void {
  void loadSiglipSession().catch(() => {
    /* Next embed will retry. */
  })
}

export async function embedImage(
  blob: Blob,
  onProgress?: (progress: ClipProgress) => void,
): Promise<Float32Array> {
  if (typeof document === 'undefined') throw new ClipError('runtime', 'The scanner runs in the browser')
  if (onProgress) progressListeners.add(onProgress)
  try {
    const source = await workingCanvasFromBlob(blob)
    const prepared = await preparePhotoCropFromCanvas(source)
    return await embedPreparedInner(prepared)
  } finally {
    if (onProgress) progressListeners.delete(onProgress)
  }
}
