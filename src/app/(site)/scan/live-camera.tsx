'use client'

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { Button } from '@/components/ui/ds-index'
import { prefetchDetector, prefetchSiglip } from '@/lib/clip/browser'
import {
  cameraFailureFromError,
  cameraSupported,
  canRetryCamera,
  captureSize,
  LIVE_CAMERA_CONSTRAINTS,
  LIVE_CAMERA_COPY,
  LIVE_CAPTURE_JPEG_QUALITY,
  liveCameraReducer,
  shouldAutoStartCamera,
  type CameraErrorContext,
} from '@/lib/scan/live-camera-state'

type Props = {
  /** Shutter still as a JPEG. The camera is already off when this runs. */
  onCapture: (file: File) => void
  /** Opens the photo library picker. A successful pick unmounts this component, which stops the camera. */
  onChoosePhoto: () => void
  /** Last resort when there is no live camera: the system camera file input. */
  onSystemCamera: () => void
  disabled?: boolean
}

async function readCameraPermission(): Promise<CameraErrorContext['permission']> {
  try {
    const status = await navigator.permissions?.query({ name: 'camera' as PermissionName })
    const state = status?.state
    return state === 'granted' || state === 'denied' || state === 'prompt' ? state : null
  } catch {
    return null
  }
}

function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop())
}

/**
 * Mobile Scan mode viewfinder: rear camera in the 1:1 scan box, a stamp-blue framing guide and a
 * shutter. Frames and the still stay in the browser; the still is the full native frame (the crop step trims) and goes to the existing `pickFile`.
 */
export default function LiveCamera({ onCapture, onChoosePhoto, onSystemCamera, disabled = false }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const requestId = useRef(0)
  const prefetched = useRef(false)
  /** True while the tab is hidden or the page is going into the back/forward cache. */
  const suspended = useRef(false)
  const [state, dispatch] = useReducer(liveCameraReducer, 'idle')
  const stateRef = useRef(state)
  const [frameReady, setFrameReady] = useState(false)
  const [capturing, setCapturing] = useState(false)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  /** Stop every track, drop the stream from the video, and ignore any getUserMedia still in flight. */
  const stopTracks = useCallback(() => {
    requestId.current += 1
    stopStream(streamRef.current)
    streamRef.current = null
    const video = videoRef.current
    if (video) {
      video.pause()
      video.srcObject = null
    }
  }, [])

  /**
   * Everything up to the getUserMedia call is synchronous, so a tap handler keeps its user
   * gesture on iOS Safari.
   */
  const startCamera = useCallback(
    async (userInitiated: boolean) => {
      const media = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined
      const hasGetUserMedia = typeof media?.getUserMedia === 'function'
      if (!media || !cameraSupported({ hasGetUserMedia, isSecureContext: window.isSecureContext })) {
        dispatch({ type: 'unsupported' })
        return
      }
      stopTracks()
      const id = requestId.current
      setFrameReady(false)
      dispatch({ type: 'start' })
      try {
        const stream = await media.getUserMedia(LIVE_CAMERA_CONSTRAINTS)
        if (requestId.current !== id) {
          stopStream(stream)
          return
        }
        streamRef.current = stream
        dispatch({ type: 'stream' })
      } catch (error) {
        if (requestId.current !== id) return
        const permission = await readCameraPermission()
        if (requestId.current !== id) return
        dispatch({ type: 'fail', failure: cameraFailureFromError(error, { userInitiated, permission }) })
      }
    },
    [stopTracks],
  )

  const pause = useCallback(() => {
    suspended.current = true
    stopTracks()
    dispatch({ type: 'stop' })
  }, [stopTracks])

  // Auto-start on mount, and again after the tab comes back (see the visibility handler).
  useEffect(() => {
    const visible = document.visibilityState === 'visible' && !suspended.current
    if (!shouldAutoStartCamera({ device: 'mobile', mode: 'own', hasFile: false, state, visible })) return
    void startCamera(false)
  }, [state, startCamera])

  // Attach the stream once the video is showing.
  useEffect(() => {
    if (state !== 'live') return
    const video = videoRef.current
    const stream = streamRef.current
    if (!video || !stream) return
    video.muted = true
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
    video.srcObject = stream
    void video.play().catch(() => {
      /* autoPlay + muted usually covers this; the shutter stays off until a frame arrives. */
    })
  }, [state])

  // Camera light off on hidden tab and pagehide; try again when the tab is visible.
  useEffect(() => {
    function onVisibility() {
      if (document.visibilityState === 'hidden') pause()
      else resume()
    }
    function resume() {
      if (document.visibilityState !== 'visible') return
      suspended.current = false
      if (stateRef.current === 'idle') void startCamera(false)
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', pause)
    window.addEventListener('pageshow', resume)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', pause)
      window.removeEventListener('pageshow', resume)
    }
  }, [pause, startCamera])

  // Unmount (photo picked, Demo mode, Scan another remount, leaving /scan): camera off.
  useEffect(() => () => stopTracks(), [stopTracks])

  // Warm the models once the permission prompt is settled, without waiting on them.
  useEffect(() => {
    if (prefetched.current || state === 'idle' || state === 'requesting') return
    prefetched.current = true
    prefetchDetector()
    prefetchSiglip()
  }, [state])

  const live = state === 'live'
  const shutterReady = live && frameReady && !capturing && !disabled

  async function capture() {
    const video = videoRef.current
    if (!video || !shutterReady) return
    const size = captureSize(video.videoWidth, video.videoHeight)
    if (!size) return
    const canvas = document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    const context = canvas.getContext('2d')
    if (!context) return
    setCapturing(true)
    context.drawImage(video, 0, 0, size.width, size.height)
    video.pause()
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/jpeg', LIVE_CAPTURE_JPEG_QUALITY)
    })
    if (!blob) {
      setCapturing(false)
      void video.play().catch(() => {})
      return
    }
    stopTracks()
    dispatch({ type: 'capture' })
    onCapture(new File([blob], 'scan.jpg', { type: 'image/jpeg', lastModified: Date.now() }))
  }

  let message: string | null = null
  if (state === 'idle' || state === 'requesting') message = LIVE_CAMERA_COPY.requesting
  else if (state === 'denied') message = LIVE_CAMERA_COPY.denied
  else if (state === 'no-camera') message = LIVE_CAMERA_COPY.noCamera
  else if (state === 'error') message = LIVE_CAMERA_COPY.error

  const showRetry = canRetryCamera(state) && state !== 'blocked'

  return (
    <>
      <div className={`scan-preview scan-live${live ? ' is-live' : ' scan-preview-empty'}`} data-camera-state={state}>
        <video
          ref={videoRef}
          className="scan-live-video"
          aria-label="Live camera preview"
          autoPlay
          muted
          playsInline
          hidden={!live}
          onLoadedData={() => setFrameReady(true)}
        />
        {live ? (
          <div className="scan-live-guide" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        ) : null}
        {state === 'blocked' ? (
          <button type="button" className="scan-live-tap" disabled={disabled} onClick={() => void startCamera(true)}>
            {LIVE_CAMERA_COPY.blocked}
          </button>
        ) : null}
        {message ? <p role="status">{message}</p> : null}
      </div>

      {state === 'blocked' ? (
        <div className="scan-actions is-single">
          <Button type="button" variant="secondary" fullWidth disabled={disabled} onClick={onChoosePhoto}>
            Choose photo
          </Button>
        </div>
      ) : (
        <div className="scan-actions">
          {state === 'no-camera' ? (
            <Button type="button" variant="primary" fullWidth disabled={disabled} onClick={onSystemCamera}>
              Take photo
            </Button>
          ) : showRetry ? (
            <Button type="button" variant="primary" fullWidth disabled={disabled} onClick={() => void startCamera(true)}>
              Try again
            </Button>
          ) : (
            <Button type="button" variant="primary" fullWidth disabled={!shutterReady} onClick={() => void capture()}>
              Take photo
            </Button>
          )}
          <Button type="button" variant="secondary" fullWidth disabled={disabled} onClick={onChoosePhoto}>
            Choose photo
          </Button>
        </div>
      )}
    </>
  )
}
