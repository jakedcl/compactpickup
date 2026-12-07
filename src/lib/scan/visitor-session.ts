import type { ScanCatalogTruck, ScanVerdict } from '@/lib/binder/scan-types'

/** Shown only on the empty /scan picker, before any photo is chosen. */
export const SCAN_IDLE_INTRO_COPY =
  'THIS MODEL WAS TRAINED ON THOUSANDS OF PHOTOS OF THE COMPACT PICKUPS IN OUR CATALOG. IT RUNS ON YOUR DEVICE, AND WE WON\'T USE YOUR PHOTO WITHOUT PERMISSION.'

export const SCAN_CONSENT_ISLAND_HEADING = 'CAN WE USE THESE RESULTS TO IMPROVE?'

export type VisitorCorrection =
  | { kind: 'catalog'; truck: ScanCatalogTruck }
  | { kind: 'custom'; text: string }

export type VisitorSubmitPhase = 'idle' | 'sending' | 'sent' | 'duplicate' | 'error'

/**
 * The island belongs to the page it first showed on. Leaving that page without answering
 * counts as no: the session ends and nothing is sent.
 */
export function shouldDismissIslandOnNavigation(shownOnPath: string | null, pathname: string): boolean {
  return shownOnPath !== null && shownOnPath !== pathname
}

/** How long the "Sent" / "Nothing sent" notice stays before it goes away. */
export const CONSENT_NOTICE_MS = 3000

/**
 * Short text for the notice after the visitor answers the consent question.
 * "No" ends as `idle`; a photo the library already has still counts as sent.
 */
export function consentNoticeText(phase: VisitorSubmitPhase, message: string): string {
  if (phase === 'sent' || phase === 'duplicate') return 'Sent'
  if (phase === 'idle') return 'Nothing sent'
  return message || 'Nothing sent'
}

export type ConsentIslandSurface = 'catalog' | 'scan'

export type VisitorScanSession = {
  file: File
  previewUrl: string | null
  verdict: ScanVerdict
  correction: VisitorCorrection | null
  /** First match from the scan API — always used for guessedTruckId/Slug on submit. */
  topGuess: ScanCatalogTruck
  /** Catalog handoffs show the island off /scan; custom wrong keeps it on /scan. */
  islandSurface: ConsentIslandSurface
  submitPhase: VisitorSubmitPhase
  submitMessage: string
  /** After Yes or No the island collapses to Scan another only. */
  consentAnswered: boolean
}

export function verdictFromGuessIndex(index: number): ScanVerdict {
  return index === 0 ? 'right' : 'wrong'
}

export function correctionFromGuessIndex(
  index: number,
  match: ScanCatalogTruck,
): VisitorCorrection | null {
  if (index === 0) return null
  return { kind: 'catalog', truck: match }
}

export function shouldBeginConsentIsland(verdict: ScanVerdict): boolean {
  return verdict !== 'idk'
}

export function hasActiveVisitorSession(session: VisitorScanSession | null): boolean {
  return Boolean(session?.file && shouldBeginConsentIsland(session.verdict))
}

function onScanRoute(pathname: string): boolean {
  return pathname === '/scan' || pathname.startsWith('/scan/')
}

/** Whether the sticky consent bar should render on this route (session may still be in memory). */
export function shouldShowConsentIsland(pathname: string, session: VisitorScanSession | null): boolean {
  if (!hasActiveVisitorSession(session)) return false
  const surface = session!.islandSurface
  const onScan = onScanRoute(pathname)
  if (surface === 'catalog') return !onScan
  return onScan
}

/**
 * Whether auto-scan should run after the crop step finishes. It runs once per photo:
 * after a failed scan (`scanFailed`) the visitor must tap Try again, otherwise the
 * failure re-triggers the scan effect and loops forever.
 */
export function shouldAutoScanAfterCrop(input: {
  cropPhase: 'idle' | 'cropping' | 'ready' | 'error'
  hasFile: boolean
  scanning: boolean
  hasResult: boolean
  cropError: boolean
  scanFailed: boolean
}): boolean {
  if (input.cropError || input.cropPhase !== 'ready') return false
  if (input.scanFailed) return false
  if (!input.hasFile || input.scanning || input.hasResult) return false
  return true
}

export type VisitorProgressInput = {
  modelDownloading: boolean
  scanning: boolean
  cropBusy: boolean
}

export function visitorProgressLabel(input: VisitorProgressInput): string {
  if (input.modelDownloading) return 'Downloading the scanner…'
  if (input.scanning) return 'Scanning the truck…'
  return 'Cropping the truck…'
}

export function visitorProgressValue(input: VisitorProgressInput, cropProgress: number, scanProgress: number): number {
  if (input.modelDownloading) return Math.max(cropProgress, scanProgress)
  if (input.scanning) return scanProgress
  return cropProgress
}

export function visitorProgressVisible(input: VisitorProgressInput): boolean {
  return input.modelDownloading || input.cropBusy || input.scanning
}

/** Progress bar only while work is in flight — not after results or a scan error. */
export function shouldShowVisitorProgress(
  input: VisitorProgressInput,
  page: {
    pageStep: 'results' | 'correction' | null
    phase: 'idle' | 'preview' | 'working' | 'error'
  },
): boolean {
  if (page.pageStep === 'results' || page.pageStep === 'correction') return false
  if (page.phase === 'error') return false
  return visitorProgressVisible(input)
}

export function shouldShowScanStatus(
  status: string,
  input: { phase: 'idle' | 'preview' | 'working' | 'error'; cropError: boolean; hasResult: boolean },
): boolean {
  if (!status) return false
  if (input.phase === 'error' || input.cropError) return true
  if (input.hasResult) return false
  return true
}
