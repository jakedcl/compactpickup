/**
 * Live camera controller for mobile `/scan` (Scan mode, no photo yet).
 * Pure helpers only, so `npm run test:binder` can cover them. The React side lives in
 * `src/app/(site)/scan/live-camera.tsx`.
 */

export type LiveCameraState =
  | 'idle'
  | 'requesting'
  | 'live'
  | 'blocked'
  | 'denied'
  | 'no-camera'
  | 'error'
  | 'captured'

/** States a getUserMedia failure can land in. */
export type LiveCameraFailure = 'blocked' | 'denied' | 'no-camera' | 'error'

export type LiveCameraEvent =
  /** Auto-start on mount, or the visitor tapped the box / Try again. */
  | { type: 'start' }
  /** No `navigator.mediaDevices.getUserMedia`, or not a secure context. */
  | { type: 'unsupported' }
  /** getUserMedia resolved and the stream is attached. */
  | { type: 'stream' }
  /** getUserMedia rejected. */
  | { type: 'fail'; failure: LiveCameraFailure }
  /** Shutter pressed: tracks stopped, still handed to the scanner. */
  | { type: 'capture' }
  /** Tab hidden, Demo mode, or another reason to turn the camera off and wait. */
  | { type: 'stop' }

/** States where the camera hardware must be off. Every state except `requesting` and `live`. */
export function cameraShouldBeOff(state: LiveCameraState): boolean {
  return state !== 'requesting' && state !== 'live'
}

/** States where a tap (box or Try again) can start the camera again. */
export function canRetryCamera(state: LiveCameraState): boolean {
  return state === 'blocked' || state === 'denied' || state === 'error'
}

export function liveCameraReducer(state: LiveCameraState, event: LiveCameraEvent): LiveCameraState {
  switch (event.type) {
    case 'start':
      return state === 'idle' || canRetryCamera(state) ? 'requesting' : state
    case 'unsupported':
      return state === 'captured' ? state : 'no-camera'
    case 'stream':
      return state === 'requesting' ? 'live' : state
    case 'fail':
      return state === 'requesting' ? event.failure : state
    case 'capture':
      return state === 'live' ? 'captured' : state
    case 'stop':
      return state === 'requesting' || state === 'live' ? 'idle' : state
    default:
      return state
  }
}

export type CameraSupportInput = {
  hasGetUserMedia: boolean
  isSecureContext: boolean
}

/** Plain HTTP (not localhost) and browsers without getUserMedia count as no camera. */
export function cameraSupported({ hasGetUserMedia, isSecureContext }: CameraSupportInput): boolean {
  return hasGetUserMedia && isSecureContext
}

export type AutoStartInput = {
  device: 'unknown' | 'mobile' | 'desktop'
  mode: 'own' | 'demo'
  hasFile: boolean
  state: LiveCameraState
  visible: boolean
}

/** Only mobile Scan mode with no photo yet, in a visible tab, from `idle`. Desktop never starts. */
export function shouldAutoStartCamera({ device, mode, hasFile, state, visible }: AutoStartInput): boolean {
  return device === 'mobile' && mode === 'own' && !hasFile && visible && state === 'idle'
}

export type CameraErrorContext = {
  /** True when the request came from a tap (box or Try again), false for auto-start. */
  userInitiated: boolean
  /** `navigator.permissions.query({ name: 'camera' })` when the browser answers; otherwise null. */
  permission?: 'granted' | 'denied' | 'prompt' | null
}

function errorName(error: unknown): string {
  if (error && typeof error === 'object' && 'name' in error) {
    const name = (error as { name?: unknown }).name
    if (typeof name === 'string') return name
  }
  return ''
}

/**
 * Map a getUserMedia rejection to a state.
 *
 * iOS Safari rejects an auto-start without a user gesture with `NotAllowedError`, the same name
 * as a real "Don't Allow". So an auto-start `NotAllowedError` goes to `blocked` (tap to open),
 * unless the browser says the camera permission is already `denied`. A `NotAllowedError` after
 * a tap is a real refusal: `denied`.
 */
export function cameraFailureFromError(error: unknown, context: CameraErrorContext): LiveCameraFailure {
  const name = errorName(error)
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'no-camera'
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    if (context.permission === 'denied') return 'denied'
    return context.userInitiated ? 'denied' : 'blocked'
  }
  if (name === 'SecurityError' || name === 'AbortError') {
    return context.userInitiated ? 'error' : 'blocked'
  }
  return 'error'
}

export const LIVE_CAMERA_COPY = {
  requesting: 'Opening the camera…',
  blocked: 'Tap to open camera',
  denied: 'Camera access is off. Allow the camera for this site and try again, or choose a photo.',
  noCamera: 'No camera is available here. Choose a photo instead.',
  error: 'The camera did not start. Try again, or choose a photo.',
} as const

/** JPEG quality for the shutter still. Same as the crop preview in scanner.tsx. */
export const LIVE_CAPTURE_JPEG_QUALITY = 0.92

/** Native frame size, never upscaled. Null until the video has metadata. */
export function captureSize(videoWidth: number, videoHeight: number): { width: number; height: number } | null {
  if (!Number.isFinite(videoWidth) || !Number.isFinite(videoHeight)) return null
  if (videoWidth <= 0 || videoHeight <= 0) return null
  return { width: Math.round(videoWidth), height: Math.round(videoHeight) }
}

export const LIVE_CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: 'environment' },
    width: { ideal: 1920 },
    height: { ideal: 1080 },
  },
}
