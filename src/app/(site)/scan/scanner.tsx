'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import DemoPanel, { type DemoTimings } from '@/components/scan/DemoPanel'
import DemoSampleRow from '@/components/scan/DemoSampleRow'
import DemoSampleStrip from '@/components/scan/DemoSampleStrip'
import DemoStage, { type DemoStagePhase } from '@/components/scan/DemoStage'
import ScanSavePhotoButton from '@/components/scan/ScanSavePhotoButton'
import { useScanSession } from '@/components/scan/ScanSessionProvider'
import { Badge, Button, Card, Panel } from '@/components/ui/ds-index'
import { dsCn } from '@/components/ui/ds-cn'
import ScanProgressBar from '@/components/ui/ScanProgressBar'
import {
  ClipError,
  EMBED_PIPELINE,
  embedPrepared,
  prefetchDetector,
  prefetchSiglip,
  preparePhotoCrop,
  type CropInfo,
  type PreparedPhoto,
  type ClipProgress,
} from '@/lib/clip/browser'
import {
  clipProgressPercent,
  isDfineProgress,
  isModelDownloadProgress,
  isSiglipProgress,
} from '@/lib/clip/progress'
import {
  assignVisibleScanDisplayPercents,
  scanGuessCardTitle,
  scanResultsEmptyMessage,
  visitorScanMatches,
  type ScanCatalogTruck,
  type ScanMatch,
  type ScanVerdict,
} from '@/lib/binder/scan-types'
import {
  correctionFromGuessIndex,
  SCAN_IDLE_INTRO_COPY,
  shouldAutoScanAfterCrop,
  shouldBeginConsentIsland,
  shouldShowScanStatus,
  verdictFromGuessIndex,
  shouldShowVisitorProgress,
  visitorProgressLabel,
  visitorProgressValue,
} from '@/lib/scan/visitor-session'
import { displayStoredAllCaps } from '@/lib/scan/copy-display'
import { DEMO_SAMPLES, type DemoSample } from '@/lib/scan/demo-samples'
import {
  allowsVisitorFeedback,
  shouldOfferSavePhoto,
  type VisitorPhotoSource,
} from '@/lib/scan/visitor-save-photo'
import LiveCamera from './live-camera'
import { ScanTruckSearch } from './scan-truck-search'
import { useCountUp } from '@/lib/useCountUp'
import { useMobileDevice } from './use-mobile-device'
import './scan.css'
import '@/components/scan/demo.css'

type Phase = 'idle' | 'preview' | 'working' | 'error'
type CropPhase = 'idle' | 'cropping' | 'ready' | 'error'
type PageStep = 'results' | 'correction'

type ScanSuccess = {
  state: 'learning' | 'match' | 'guess'
  matches: ScanMatch[]
  /** Live confident-match cutoffs from the server. Absent only if the server did not send them. */
  threshold?: number
  minMargin?: number
}

type Correction =
  | { kind: 'catalog'; truck: ScanCatalogTruck }
  | { kind: 'custom'; text: string }

function isMatch(value: unknown): value is ScanMatch {
  if (!value || typeof value !== 'object') return false
  const row = value as Partial<ScanMatch>
  return Boolean(
    typeof row.id === 'string'
    && typeof row.slug === 'string'
    && typeof row.title === 'string'
    && typeof row.maker === 'string'
    && typeof row.href === 'string'
    && row.href.startsWith('/')
    && typeof row.years === 'string'
    && typeof row.score === 'number'
    && Number.isFinite(row.score),
  )
}

function readScan(value: unknown): ScanSuccess | null {
  if (!value || typeof value !== 'object') return null
  const row = value as { ok?: unknown; state?: unknown; matches?: unknown; threshold?: unknown; minMargin?: unknown }
  if (row.ok !== true) return null
  if (row.state !== 'learning' && row.state !== 'match' && row.state !== 'guess') return null
  if (!Array.isArray(row.matches) || !row.matches.every(isMatch)) return null
  const finite = (n: unknown): number | undefined => (typeof n === 'number' && Number.isFinite(n) ? n : undefined)
  return { state: row.state, matches: row.matches, threshold: finite(row.threshold), minMargin: finite(row.minMargin) }
}

function clientMessage(error: unknown): string {
  if (error instanceof ClipError) {
    if (error.code === 'photo') return 'That photo could not be read. Try another.'
    if (error.code === 'model') return 'The scanner could not read that photo. Try another.'
  }
  return 'The scanner did not load. Check the connection and try the photo again.'
}

function messageFrom(value: unknown, fallback: string): string {
  if (!value || typeof value !== 'object') return fallback
  const message = (value as { message?: unknown }).message
  return typeof message === 'string' && message.length > 0 && message.length < 200 ? message : fallback
}

function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true
  return /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name)
}

async function canvasPreviewUrl(canvas: HTMLCanvasElement): Promise<string> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.92)
  })
  if (!blob) throw new ClipError('photo', 'Could not read the photo')
  return URL.createObjectURL(blob)
}

const DEMO_HASH = '#demo'

function hashDemoOpen(): boolean {
  return DEMO_SAMPLES.length > 0 && window.location.hash === DEMO_HASH
}

function setDemoHash(open: boolean) {
  try {
    window.history.replaceState(null, '', open ? `/scan${DEMO_HASH}` : '/scan')
  } catch {
    /* The demo view still works without the shareable hash. */
  }
}

function ScanMatchPercent({ percent }: { percent: number }) {
  const shown = useCountUp(percent, 400)
  return <span>Match {shown}%</span>
}

function UploadIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m21 16-5-5-8 8" />
    </svg>
  )
}

export default function Scanner({
  trucks,
  catalogStatus,
}: {
  trucks: ScanCatalogTruck[]
  catalogStatus: 'ready' | 'error'
}) {
  const router = useRouter()
  const { beginSession, clearSession, registerScannerReset, goToFreshScan } = useScanSession()
  const device = useMobileDevice()
  const runId = useRef(0)
  const cropRunId = useRef(0)
  const previewRef = useRef<string | null>(null)
  const preparedRef = useRef<PreparedPhoto | null>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const libraryInputRef = useRef<HTMLInputElement>(null)
  const chooseInputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)

  const [phase, setPhase] = useState<Phase>('idle')
  const [cropPhase, setCropPhase] = useState<CropPhase>('idle')
  const [cropProgress, setCropProgress] = useState(0)
  const [scanProgress, setScanProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<ScanSuccess | null>(null)
  const [pageStep, setPageStep] = useState<PageStep | null>(null)
  const [dragging, setDragging] = useState(false)
  const [photoSource, setPhotoSource] = useState<VisitorPhotoSource | null>(null)
  const [modelDownloading, setModelDownloading] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)
  const [pasteKey, setPasteKey] = useState('Ctrl')
  const [sample, setSample] = useState<DemoSample | null>(null)
  const [cropInfo, setCropInfo] = useState<CropInfo | null>(null)
  const [timings, setTimings] = useState<DemoTimings | null>(null)
  const sawDownload = useRef(false)

  const scanning = phase === 'working'
  const cropBusy = cropPhase === 'cropping'
  const cropError = cropPhase === 'error'
  const busy = scanning || cropBusy
  const idle = !file
  const visibleMatches = result ? visitorScanMatches(result.matches) : []
  const top = visibleMatches[0] ?? null
  const canFeedback = visibleMatches.length > 0 && allowsVisitorFeedback(photoSource)
  const demoSample = photoSource === 'sample' ? sample : null
  const topCatalog = top
    ? { id: top.id, slug: top.slug, title: top.title, maker: top.maker, href: top.href, years: top.years }
    : null

  const clearPreviewUrl = useCallback(() => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = null
  }, [])

  useEffect(() => {
    const revoke = () => clearPreviewUrl()
    window.addEventListener('pagehide', revoke)
    return () => window.removeEventListener('pagehide', revoke)
  }, [clearPreviewUrl])

  const resetScannerToPicker = useCallback(() => {
    runId.current += 1
    cropRunId.current += 1
    preparedRef.current = null
    clearPreviewUrl()
    setFile(null)
    setPreview(null)
    setPhase('idle')
    setCropPhase('idle')
    setCropProgress(0)
    setScanProgress(0)
    setModelDownloading(false)
    setResult(null)
    setPageStep(null)
    setPhotoSource(null)
    setSample(null)
    setCropInfo(null)
    setTimings(null)
    sawDownload.current = false
    setStatus('')
  }, [clearPreviewUrl])

  useEffect(() => {
    registerScannerReset(resetScannerToPicker)
    return () => registerScannerReset(null)
  }, [registerScannerReset, resetScannerToPicker])

  const resetSession = useCallback(() => {
    clearSession()
    resetScannerToPicker()
  }, [clearSession, resetScannerToPicker])

  function trackClipProgress(progress: ClipProgress) {
    if (isModelDownloadProgress(progress)) {
      sawDownload.current = true
      setModelDownloading(true)
    }
    if (
      progress.status === 'ready' &&
      (isDfineProgress(progress) || isSiglipProgress(progress))
    ) {
      setModelDownloading(false)
    }
  }

  const pickFile = useCallback((next: File, source: VisitorPhotoSource) => {
    if (!isImageFile(next)) {
      setStatus('That file is not a photo. Choose a JPEG, PNG, or WebP.')
      return
    }
    clearSession()
    runId.current += 1
    cropRunId.current += 1
    preparedRef.current = null
    clearPreviewUrl()
    setFile(next)
    setPreview(null)
    setPhase('preview')
    setCropPhase('cropping')
    setCropProgress(4)
    setScanProgress(0)
    setResult(null)
    setPageStep(null)
    setPhotoSource(source)
    setSample(null)
    setCropInfo(null)
    setTimings(null)
    sawDownload.current = false
    setModelDownloading(false)
    setStatus('')
  }, [clearPreviewUrl, clearSession])

  useEffect(() => {
    if (!file) return undefined
    const blob: Blob = file
    const id = (cropRunId.current += 1)
    let cancelled = false
    let creep: ReturnType<typeof setInterval> | null = null
    creep = setInterval(() => {
      setCropProgress((value) => Math.min(94, value + (value < 40 ? 1.5 : 0.4)))
    }, 180)

    async function run() {
      try {
        const prepared = await preparePhotoCrop(blob, (progress) => {
          if (cancelled || cropRunId.current !== id) return
          trackClipProgress(progress)
          if (!isDfineProgress(progress)) return
          const n = clipProgressPercent(progress)
          if (n != null) setCropProgress((value) => Math.max(value, Math.min(90, 6 + n * 0.84)))
          if (progress.status === 'ready') setCropProgress((value) => Math.max(value, 72))
        })
        if (cancelled || cropRunId.current !== id) return
        if (creep) clearInterval(creep)
        setCropProgress(100)
        preparedRef.current = prepared
        setCropInfo(prepared.crop)
        clearPreviewUrl()
        const url = await canvasPreviewUrl(prepared.previewCanvas)
        previewRef.current = url
        setPreview(url)
        setCropPhase('ready')
        prefetchSiglip()
      } catch (error) {
        if (cancelled || cropRunId.current !== id) return
        if (creep) clearInterval(creep)
        setCropPhase('error')
        setPhase('error')
        setStatus(clientMessage(error))
      }
    }
    void run()
    return () => {
      cancelled = true
      if (creep) clearInterval(creep)
    }
  }, [file, clearPreviewUrl])

  const scanPhoto = useCallback(async () => {
    const prepared = preparedRef.current
    if (!prepared || !file) return
    const id = (runId.current += 1)
    setPhase('working')
    setResult(null)
    setPageStep(null)
    setScanProgress(8)
    const creep: ReturnType<typeof setInterval> | null = setInterval(() => {
      setScanProgress((value) => Math.min(97, value + 0.35))
    }, 120)
    try {
      const fingerprintStart = performance.now()
      const vector = await embedPrepared(prepared, (progress) => {
        if (runId.current !== id) return
        trackClipProgress(progress)
        if (!isSiglipProgress(progress)) return
        const n = clipProgressPercent(progress)
        if (n != null) setScanProgress((value) => Math.max(value, Math.min(70, 8 + n * 0.62)))
        if (progress.status === 'ready') setScanProgress((value) => Math.max(value, 68))
      })
      if (runId.current !== id) return
      const fingerprintMs = performance.now() - fingerprintStart
      setModelDownloading(false)
      setScanProgress((value) => Math.max(value, 76))
      const matchStart = performance.now()
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ embedding: Array.from(vector), pipeline: EMBED_PIPELINE }),
      })
      if (runId.current !== id) return
      setScanProgress((value) => Math.max(value, 92))
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        setPhase('error')
        const stale =
          payload &&
          typeof payload === 'object' &&
          (payload as { reload?: unknown }).reload === true
        const fallback = stale
          ? 'This tab is still on the old scanner. Reload the page and try again.'
          : 'Signal lost. The scanner did not answer.'
        setStatus(messageFrom(payload, fallback))
        return
      }
      const parsed = readScan(payload)
      if (!parsed) {
        setPhase('error')
        setStatus('Signal lost. The scanner did not answer.')
        return
      }
      setScanProgress(100)
      setTimings({
        fingerprintMs,
        matchMs: performance.now() - matchStart,
        coldStart: sawDownload.current,
      })
      setResult(parsed)
      setPhase('preview')
      setPageStep('results')
      if (parsed.state === 'learning') {
        setStatus('The scanner is still learning. Reference photos are not ready yet.')
      } else if (parsed.matches.length === 0) {
        setStatus('Not sure. The closest photos are not on a truck page yet.')
      } else {
        setStatus('')
      }
    } catch (error) {
      if (runId.current !== id) return
      setPhase('error')
      setStatus(clientMessage(error))
    } finally {
      if (creep) clearInterval(creep)
      setModelDownloading(false)
    }
  }, [file])

  useEffect(() => {
    if (
      !shouldAutoScanAfterCrop({
        cropPhase,
        hasFile: Boolean(file),
        scanning,
        hasResult: Boolean(result),
        cropError,
        scanFailed: phase === 'error',
      })
    ) {
      return
    }
    void scanPhoto()
  }, [cropPhase, file, scanning, result, cropError, phase, scanPhoto])

  function handoffToIsland(
    verdict: ScanVerdict,
    correction: Correction | null,
    islandSurface: 'catalog' | 'scan',
  ) {
    if (!allowsVisitorFeedback(photoSource)) return
    if (!file || !topCatalog || !preview || !shouldBeginConsentIsland(verdict)) return
    const previewUrl = preview
    previewRef.current = null
    setPreview(null)
    beginSession({
      file,
      previewUrl,
      verdict,
      correction,
      topGuess: topCatalog,
      islandSurface,
    })
  }

  function onNotSure() {
    resetSession()
  }

  function pickGuess(match: ScanMatch, index: number) {
    if (!topCatalog) return
    const verdict = verdictFromGuessIndex(index)
    const correction = correctionFromGuessIndex(index, match)
    handoffToIsland(verdict, correction, 'catalog')
    router.push(match.href)
  }

  useEffect(() => {
    if (device !== 'desktop') return undefined
    function hasFiles(event: DragEvent): boolean {
      return [...(event.dataTransfer?.types ?? [])].includes('Files')
    }
    function onDragEnter(event: DragEvent) {
      if (!hasFiles(event)) return
      event.preventDefault()
      dragDepth.current += 1
      setDragging(true)
    }
    function onDragOver(event: DragEvent) {
      if (!hasFiles(event)) return
      event.preventDefault()
    }
    function onDragLeave(event: DragEvent) {
      if (!hasFiles(event)) return
      event.preventDefault()
      dragDepth.current = Math.max(0, dragDepth.current - 1)
      if (dragDepth.current === 0) setDragging(false)
    }
    function onDrop(event: DragEvent) {
      if (!hasFiles(event)) return
      event.preventDefault()
      dragDepth.current = 0
      setDragging(false)
      const item = event.dataTransfer?.files?.[0]
      if (item && isImageFile(item)) pickFile(item, 'drop')
    }
    function onPaste(event: ClipboardEvent) {
      const item = [...(event.clipboardData?.items ?? [])].find((row) => row.type.startsWith('image/'))
      const blob = item?.getAsFile()
      if (blob) {
        event.preventDefault()
        pickFile(blob, 'paste')
      }
    }
    window.addEventListener('dragenter', onDragEnter)
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('drop', onDrop)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('dragenter', onDragEnter)
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('drop', onDrop)
      window.removeEventListener('paste', onPaste)
    }
  }, [device, pickFile])

  function changeDemoOpen(next: boolean) {
    setDemoOpen(next)
    setDemoHash(next)
  }

  useEffect(() => {
    // The server cannot see the hash, so open the demo samples after mount to keep hydration clean.
    const sync = () => setDemoOpen(hashDemoOpen())
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    // Mac keyboards paste with Command, everything else with Control.
    if (/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) setPasteKey('⌘')
  }, [])

  useEffect(() => {
    if (!demoOpen) return
    // Start the model downloads while the visitor looks at the samples.
    prefetchDetector()
    prefetchSiglip()
  }, [demoOpen])

  async function pickSample(next: DemoSample) {
    try {
      const response = await fetch(next.src)
      if (!response.ok) throw new Error('sample_missing')
      const blob = await response.blob()
      const name = next.src.split('/').pop() ?? 'sample.jpg'
      pickFile(new File([blob], name, { type: blob.type || 'image/jpeg' }), 'sample')
      setSample(next)
    } catch {
      setStatus('That sample photo did not load. Try another.')
    }
  }

  function onCameraChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0]
    event.target.value = ''
    if (next) pickFile(next, 'camera')
  }

  function onLibraryChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0]
    event.target.value = ''
    if (next) pickFile(next, 'library')
  }

  function onChooseChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0]
    event.target.value = ''
    if (next) pickFile(next, 'desktop')
  }

  const demoPhase: DemoStagePhase = cropBusy
    ? 'detecting'
    : scanning
      ? 'fingerprinting'
      : result
        ? 'done'
        : 'boxed'
  const progressInput = { modelDownloading, scanning, cropBusy }
  const progressVisible = shouldShowVisitorProgress(progressInput, { pageStep, phase })
  const progressLabel = visitorProgressLabel(progressInput)
  const progressValue = visitorProgressValue(progressInput, cropProgress, scanProgress)
  const offerSave = Boolean(file && photoSource && shouldOfferSavePhoto(photoSource))
  const showStatus = shouldShowScanStatus(status, {
    phase,
    cropError,
    hasResult: Boolean(result && visibleMatches.length > 0 && pageStep === 'results'),
  })

  const displayPercents = assignVisibleScanDisplayPercents(visibleMatches)
  const resultsEmptyMessage = result
    ? scanResultsEmptyMessage(result.matches.length, visibleMatches.length)
    : ''

  function onScanAnother() {
    goToFreshScan()
    // A demo sample goes back to the sample grid. Any other photo goes back to the normal picker.
    const backToDemo = demoOpen && photoSource === 'sample'
    setDemoOpen(backToDemo)
    router.push(backToDemo ? `/scan${DEMO_HASH}` : '/scan')
  }

  return (
    <div className={`scan-shell font-ds-sans${idle ? ' is-idle' : ' has-photo'}`}>
      {dragging ? (
        <div className="scan-drop-overlay" aria-hidden="true">
          <p>Drop photo</p>
        </div>
      ) : null}

      <Panel variant="outline" className="scan-panel !gap-3">
      {idle && demoOpen && DEMO_SAMPLES.length > 0 ? (
        <>
          <Button type="button" variant="secondary" fullWidth disabled={busy} onClick={() => changeDemoOpen(false)}>
            {device === 'mobile' ? 'Back to camera' : 'Back to upload'}
          </Button>
          <DemoSampleStrip samples={DEMO_SAMPLES} disabled={busy} onPick={(next) => void pickSample(next)} />
          {showStatus ? (
            <p className="scan-status" role="status">
              {status}
            </p>
          ) : null}
        </>
      ) : idle ? (
        <>
          {device === 'mobile' ? (
            <>
              <LiveCamera
                disabled={busy}
                onCapture={(shot) => pickFile(shot, 'camera')}
                onSystemCamera={() => cameraInputRef.current?.click()}
              />
              <div className="scan-actions">
                <Button type="button" variant="primary" fullWidth disabled={busy} onClick={() => libraryInputRef.current?.click()}>
                  Choose photo
                </Button>
                {DEMO_SAMPLES.length > 0 ? (
                  <Button type="button" variant="secondary" fullWidth disabled={busy} onClick={() => changeDemoOpen(true)}>
                    Try a demo
                  </Button>
                ) : null}
              </div>
              {DEMO_SAMPLES.length > 0 ? (
                <DemoSampleRow samples={DEMO_SAMPLES} disabled={busy} onPick={(next) => void pickSample(next)} />
              ) : null}
            </>
          ) : device === 'desktop' ? (
            <>
              {/* Clicking anywhere in the box opens the picker. Drag and drop and paste are window-level, so they work over it too. */}
              <div
                className={dsCn('scan-preview scan-preview-empty scan-dropzone', dragging && 'is-drag')}
                onClick={() => {
                  if (!busy) chooseInputRef.current?.click()
                }}
              >
                <div className="scan-dropzone-inner" aria-hidden="true" />
                <div className="scan-dropzone-content">
                  <span className="scan-dropzone-icon">
                    <UploadIcon />
                  </span>
                  <span className="scan-dropzone-title">Drop a photo here</span>
                  <span className="scan-dropzone-hint">
                    or paste with <kbd>{pasteKey}</kbd>
                    <kbd>V</kbd>
                  </span>
                  <Button
                    type="button"
                    variant="primary"
                    disabled={busy}
                    className="scan-dropzone-button"
                    onClick={(event) => {
                      event.stopPropagation()
                      chooseInputRef.current?.click()
                    }}
                  >
                    Choose photo
                  </Button>
                </div>
              </div>
              {DEMO_SAMPLES.length > 0 ? (
                <div className="scan-actions is-single">
                  <Button type="button" variant="secondary" fullWidth disabled={busy} onClick={() => changeDemoOpen(true)}>
                    Try a demo
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="scan-preview scan-preview-empty">
              <p>Preparing camera controls</p>
            </div>
          )}
          <p className="scan-idle-intro scan-small-print font-ds-sans text-ds-body text-ds-muted">
            {displayStoredAllCaps(SCAN_IDLE_INTRO_COPY)}
          </p>
        </>
      ) : (
        <>
          {demoSample ? (
            <DemoStage src={demoSample.src} crop={cropInfo} phase={demoPhase} />
          ) : (
            <div className="scan-preview scan-preview-crop scan-preview-full">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Cropped truck preview" />
              ) : (
                <p>{cropBusy ? 'Cropping' : 'Working'}</p>
              )}
            </div>
          )}
          <ScanProgressBar label={progressLabel} value={progressValue} visible={progressVisible} />
          {showStatus ? (
            <p className="scan-status" role="status">
              {status}
            </p>
          ) : null}
          {phase === 'error' && file && cropPhase === 'ready' ? (
            <div className="scan-inline-actions">
              <Button type="button" variant="secondary" onClick={() => void scanPhoto()} disabled={busy}>
                Try again
              </Button>
            </div>
          ) : null}
        </>
      )}

      {device === 'mobile' ? (
        <>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="scan-hidden-input"
            aria-label="Take a photo"
            tabIndex={-1}
            onChange={onCameraChange}
          />
          <input
            ref={libraryInputRef}
            type="file"
            accept="image/*"
            className="scan-hidden-input"
            aria-label="Choose a photo"
            tabIndex={-1}
            onChange={onLibraryChange}
          />
        </>
      ) : device === 'desktop' ? (
        <input
          ref={chooseInputRef}
          type="file"
          accept="image/*"
          className="scan-hidden-input"
          aria-label="Choose a photo"
          tabIndex={-1}
          onChange={onChooseChange}
        />
      ) : null}

      {pageStep === 'results' && result ? (
        <section className="scan-page-panel" aria-label="Scan results">
          {visibleMatches.length > 0 ? (
            <ol className="scan-results ds-scan-result">
              {visibleMatches.map((match, index) => (
                <li key={match.id}>
                  <button type="button" className="scan-guess" onClick={() => pickGuess(match, index)}>
                    <Card padding="md" elevation="card" className="scan-guess-card w-full text-left">
                      <Badge tone={index === 0 ? 'accent' : 'neutral'} className="mb-2">
                        {index === 0 ? (result.state === 'match' ? 'Closest' : 'Closest guess') : 'Next closest'}
                      </Badge>
                      <span className="scan-guess-title block text-ds-body font-semibold text-ds-ink">
                        {scanGuessCardTitle(match.maker, match.title)}
                      </span>
                      {match.years ? (
                        <span className="scan-guess-years mt-1 block text-ds-body text-ds-muted">{match.years}</span>
                      ) : null}
                      <span className="scan-guess-match-row mt-2 flex items-baseline justify-between gap-2 text-ds-meta text-ds-muted">
                        <ScanMatchPercent percent={displayPercents[index]} />
                        <span className="scan-guess-more shrink-0" aria-hidden="true">
                          See more
                        </span>
                      </span>
                    </Card>
                  </button>
                </li>
              ))}
            </ol>
          ) : resultsEmptyMessage ? (
            <p role="status">{resultsEmptyMessage}</p>
          ) : null}
          {demoSample ? (
            <DemoPanel
              sample={demoSample}
              crop={cropInfo}
              timings={timings}
              state={result.state}
              matches={result.matches}
              visible={visibleMatches}
              threshold={result.threshold}
              minMargin={result.minMargin}
              pipeline={EMBED_PIPELINE}
            />
          ) : null}
          {canFeedback ? (
            <div className="scan-choice">
              <Button type="button" variant="secondary" fullWidth onClick={() => setPageStep('correction')}>
                Wrong
              </Button>
              <Button type="button" variant="secondary" fullWidth onClick={onNotSure}>
                Not sure
              </Button>
            </div>
          ) : null}
          <div className="scan-results-footer">
            {offerSave && file ? <ScanSavePhotoButton file={file} disabled={busy} /> : null}
            <Button type="button" variant="primary" fullWidth onClick={onScanAnother}>
              Scan another
            </Button>
          </div>
        </section>
      ) : null}

      {pageStep === 'correction' ? (
        <section className="scan-page-panel" aria-label="Which truck was it?">
          {catalogStatus === 'error' ? (
            <p role="status">The truck list did not load. Try again later.</p>
          ) : (
            <ScanTruckSearch
              trucks={trucks}
              disabled={busy}
              onPick={(pick) => {
                if (pick.kind === 'catalog') {
                  handoffToIsland('wrong', { kind: 'catalog', truck: pick.truck }, 'catalog')
                  router.push(pick.truck.href)
                } else {
                  handoffToIsland('wrong', { kind: 'custom', text: pick.text }, 'scan')
                  resetScannerToPicker()
                }
              }}
            />
          )}
          <div className="scan-choice">
            <Button type="button" variant="secondary" fullWidth onClick={onNotSure}>
              Not sure
            </Button>
          </div>
          <div className="scan-results-footer">
            <Button type="button" variant="primary" fullWidth onClick={onScanAnother}>
              Scan another
            </Button>
          </div>
        </section>
      ) : null}
      </Panel>
    </div>
  )
}
