import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cameraFailureFromError,
  cameraShouldBeOff,
  cameraSupported,
  canRetryCamera,
  captureSize,
  LIVE_CAMERA_CONSTRAINTS,
  liveCameraReducer,
  shouldAutoStartCamera,
  type LiveCameraState,
} from './live-camera-state'

function named(name: string): Error {
  const error = new Error(name)
  error.name = name
  return error
}

test('auto-start goes idle → requesting → live', () => {
  const requesting = liveCameraReducer('idle', { type: 'start' })
  assert.equal(requesting, 'requesting')
  assert.equal(liveCameraReducer(requesting, { type: 'stream' }), 'live')
})

test('failures land in their state only while requesting', () => {
  for (const failure of ['blocked', 'denied', 'no-camera', 'error'] as const) {
    assert.equal(liveCameraReducer('requesting', { type: 'fail', failure }), failure)
    assert.equal(liveCameraReducer('live', { type: 'fail', failure }), 'live')
  }
})

test('a late stream after stop does not turn the camera back on', () => {
  assert.equal(liveCameraReducer('idle', { type: 'stream' }), 'idle')
  assert.equal(liveCameraReducer('captured', { type: 'stream' }), 'captured')
})

test('retry from blocked, denied and error goes back to requesting', () => {
  for (const state of ['blocked', 'denied', 'error'] as const) {
    assert.equal(canRetryCamera(state), true)
    assert.equal(liveCameraReducer(state, { type: 'start' }), 'requesting')
  }
  assert.equal(canRetryCamera('no-camera'), false)
  assert.equal(liveCameraReducer('no-camera', { type: 'start' }), 'no-camera')
  assert.equal(liveCameraReducer('live', { type: 'start' }), 'live')
})

test('missing API or insecure context is no-camera', () => {
  assert.equal(cameraSupported({ hasGetUserMedia: false, isSecureContext: true }), false)
  assert.equal(cameraSupported({ hasGetUserMedia: true, isSecureContext: false }), false)
  assert.equal(cameraSupported({ hasGetUserMedia: true, isSecureContext: true }), true)
  assert.equal(liveCameraReducer('idle', { type: 'unsupported' }), 'no-camera')
})

test('shutter only captures from live, and the camera is off after it', () => {
  assert.equal(liveCameraReducer('live', { type: 'capture' }), 'captured')
  assert.equal(liveCameraReducer('requesting', { type: 'capture' }), 'requesting')
  assert.equal(cameraShouldBeOff('captured'), true)
})

test('stop (hidden tab, Demo) turns a live or pending camera off', () => {
  assert.equal(liveCameraReducer('live', { type: 'stop' }), 'idle')
  assert.equal(liveCameraReducer('requesting', { type: 'stop' }), 'idle')
  assert.equal(liveCameraReducer('denied', { type: 'stop' }), 'denied')
})

test('camera hardware is on only while requesting or live', () => {
  const states: LiveCameraState[] = ['idle', 'requesting', 'live', 'blocked', 'denied', 'no-camera', 'error', 'captured']
  const on = states.filter((state) => !cameraShouldBeOff(state))
  assert.deepEqual(on, ['requesting', 'live'])
})

test('error mapping', () => {
  const auto = { userInitiated: false }
  const tap = { userInitiated: true }
  assert.equal(cameraFailureFromError(named('NotFoundError'), auto), 'no-camera')
  assert.equal(cameraFailureFromError(named('NotFoundError'), tap), 'no-camera')
  assert.equal(cameraFailureFromError(named('NotAllowedError'), tap), 'denied')
  assert.equal(cameraFailureFromError(named('NotAllowedError'), auto), 'blocked')
  assert.equal(cameraFailureFromError(named('NotAllowedError'), { userInitiated: false, permission: 'denied' }), 'denied')
  assert.equal(cameraFailureFromError(named('SecurityError'), auto), 'blocked')
  assert.equal(cameraFailureFromError(named('SecurityError'), tap), 'error')
  assert.equal(cameraFailureFromError(named('NotReadableError'), auto), 'error')
  assert.equal(cameraFailureFromError(named('OverconstrainedError'), tap), 'error')
  assert.equal(cameraFailureFromError(new Error('boom'), auto), 'error')
  assert.equal(cameraFailureFromError(null, tap), 'error')
})

test('auto-start only on mobile Scan mode, no photo, visible tab, idle', () => {
  const base = { device: 'mobile', mode: 'own', hasFile: false, state: 'idle', visible: true } as const
  assert.equal(shouldAutoStartCamera(base), true)
  assert.equal(shouldAutoStartCamera({ ...base, device: 'desktop' }), false)
  assert.equal(shouldAutoStartCamera({ ...base, device: 'unknown' }), false)
  assert.equal(shouldAutoStartCamera({ ...base, mode: 'demo' }), false)
  assert.equal(shouldAutoStartCamera({ ...base, hasFile: true }), false)
  assert.equal(shouldAutoStartCamera({ ...base, visible: false }), false)
  assert.equal(shouldAutoStartCamera({ ...base, state: 'denied' }), false)
})

test('capture uses the native frame size and waits for metadata', () => {
  assert.deepEqual(captureSize(1920, 1080), { width: 1920, height: 1080 })
  assert.equal(captureSize(0, 0), null)
  assert.equal(captureSize(Number.NaN, 480), null)
})

test('constraints ask for the rear camera without requiring it, and no audio', () => {
  assert.equal(LIVE_CAMERA_CONSTRAINTS.audio, false)
  const video = LIVE_CAMERA_CONSTRAINTS.video as MediaTrackConstraints
  assert.deepEqual(video.facingMode, { ideal: 'environment' })
})
