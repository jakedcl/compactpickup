import { expect, test, type Page } from '@playwright/test'

/** Records every stream getUserMedia hands out, and how often it was called. */
const recordStreams = () => {
  const w = window as unknown as { __gumCalls: number; __streams: MediaStream[] }
  w.__gumCalls = 0
  w.__streams = []
  const media = navigator.mediaDevices
  if (!media?.getUserMedia) return
  const original = media.getUserMedia.bind(media)
  media.getUserMedia = async (constraints) => {
    w.__gumCalls += 1
    const stream = await original(constraints)
    w.__streams.push(stream)
    return stream
  }
}

/** The idle drop zone / live-camera box is a 1:1 square, capped on desktop. */
async function expectSquareScanBox(page: Page, maxWidth?: number) {
  const preview = page.locator('.scan-preview').first()
  await expect(preview).toBeVisible()
  const box = await preview.boundingBox()
  expect(box, 'scan box should be visible').toBeTruthy()
  expect(Math.abs((box?.width ?? 0) - (box?.height ?? 0)), 'scan box should be square').toBeLessThanOrEqual(2)
  if (maxWidth !== undefined) {
    expect(box?.width ?? 0).toBeLessThanOrEqual(maxWidth)
  }
}

/** Jake's rule: every Choose photo button is black with white text. */
async function expectBlackButton(button: ReturnType<Page['getByRole']>) {
  const colors = await button.evaluate((el) => {
    const style = getComputedStyle(el)
    return { bg: style.backgroundColor, fg: style.color }
  })
  const channels = (value: string) => (value.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number)
  expect(Math.max(...channels(colors.bg)), `Choose photo background ${colors.bg}`).toBeLessThanOrEqual(40)
  expect(Math.min(...channels(colors.fg)), `Choose photo text ${colors.fg}`).toBeGreaterThanOrEqual(235)
}

async function liveTrackCount(page: Page): Promise<number> {
  return page.evaluate(() => {
    const w = window as unknown as { __streams: MediaStream[] }
    return w.__streams.flatMap((stream) => stream.getTracks()).filter((track) => track.readyState === 'live').length
  })
}

async function expectPlaying(page: Page) {
  const video = page.getByLabel('Live camera preview')
  await expect(video).toBeVisible()
  await expect
    .poll(() => video.evaluate((el: HTMLVideoElement) => el.readyState >= 2 && !el.paused && el.videoWidth > 0))
    .toBe(true)
}

async function setVisibility(page: Page, state: 'hidden' | 'visible') {
  await page.evaluate((next) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => next })
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => next === 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)
}

test.describe('mobile live scanner @mobile', () => {
  test('opens the rear camera in the scan box with a guide and shutter', async ({ page }) => {
    await page.addInitScript(recordStreams)
    await page.goto('/scan')
    await expectPlaying(page)
    await expectSquareScanBox(page)
    await expect(page.locator('.scan-live-guide span')).toHaveCount(4)
    const shutter = page.getByRole('button', { name: 'Take photo' })
    await expect(shutter).toBeEnabled()
    await expect(page.getByRole('tab')).toHaveCount(0)
    // One round shutter inside the bottom center of the camera box, no separate Take photo bar.
    await expect(page.getByRole('button', { name: 'Take photo' })).toHaveCount(1)
    const cameraBox = await page.locator('.scan-live').boundingBox()
    const shutterBox = await shutter.boundingBox()
    expect(shutterBox && cameraBox).toBeTruthy()
    expect(Math.abs((shutterBox?.width ?? 0) - 68)).toBeLessThanOrEqual(1)
    expect(Math.abs((shutterBox?.height ?? 0) - 68)).toBeLessThanOrEqual(1)
    expect(shutterBox!.y).toBeGreaterThan(cameraBox!.y + cameraBox!.height / 2)
    expect(shutterBox!.y + shutterBox!.height).toBeLessThanOrEqual(cameraBox!.y + cameraBox!.height)
    expect(Math.abs(shutterBox!.x + shutterBox!.width / 2 - (cameraBox!.x + cameraBox!.width / 2))).toBeLessThanOrEqual(2)
    const choose = page.getByRole('button', { name: 'Choose photo' })
    await expect(choose).toBeVisible()
    await expectBlackButton(choose)
    const demo = page.getByRole('button', { name: 'Try a demo' })
    await expect(demo).toBeVisible()
    for (const button of [choose, demo]) {
      const box = await button.boundingBox()
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
      expect(box!.y).toBeGreaterThanOrEqual(cameraBox!.y + cameraBox!.height)
    }
    const constraints = await page.evaluate(() =>
      (window as unknown as { __streams: MediaStream[] }).__streams[0]?.getAudioTracks().length,
    )
    expect(constraints).toBe(0)
  })

  test('shutter stops the camera and hands the still to the crop step', async ({ page }) => {
    await page.addInitScript(recordStreams)
    await page.goto('/scan')
    await expectPlaying(page)
    await page.getByRole('button', { name: 'Take photo' }).click()
    await expect(page.getByLabel('Live camera preview')).toHaveCount(0)
    await expect(page.locator('.scan-preview-full')).toBeVisible()
    await expect.poll(() => liveTrackCount(page)).toBe(0)
  })

  // Try a demo, leaving /scan and Scan another all unmount the camera the same way.
  test('hidden tab and leaving /scan turn the camera off', async ({ page }) => {
    await page.addInitScript(recordStreams)
    await page.goto('/scan')
    await expectPlaying(page)
    await setVisibility(page, 'hidden')
    await expect.poll(() => liveTrackCount(page)).toBe(0)
    await setVisibility(page, 'visible')
    await expectPlaying(page)
    await expect.poll(() => liveTrackCount(page)).toBe(1)
    await page.getByRole('link', { name: 'Compact Pickup' }).first().click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByLabel('Live camera preview')).toHaveCount(0)
    await expect.poll(() => liveTrackCount(page)).toBe(0)
  })

  test('denied permission shows a short message, Try again and Choose photo', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __gumCalls: number }
      w.__gumCalls = 0
      navigator.mediaDevices.getUserMedia = async () => {
        w.__gumCalls += 1
        throw new DOMException('Permission denied', 'NotAllowedError')
      }
    })
    await page.goto('/scan')
    // An auto-start NotAllowedError can be iOS's missing-gesture rule, so the box becomes the tap target.
    const tap = page.getByRole('button', { name: 'Tap to open camera' })
    await expect(tap).toBeVisible()
    await expect(page.getByRole('button', { name: 'Choose photo' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Take photo' })).toHaveCount(0)
    await tap.click()
    await expect(page.getByRole('status').filter({ hasText: 'Camera access is off' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
    await expectBlackButton(page.getByRole('button', { name: 'Choose photo' }))
    await expect(page.getByLabel('Live camera preview')).toBeHidden()
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __gumCalls: number }).__gumCalls)).toBe(3)
    await expect(page.getByRole('status').filter({ hasText: 'Camera access is off' })).toBeVisible()
  })

  test('no camera API falls back to the system camera input and Choose photo', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'mediaDevices', { configurable: true, get: () => undefined })
    })
    await page.goto('/scan')
    await expect(page.getByRole('status').filter({ hasText: 'No camera is available here' })).toBeVisible()
    const shutter = page.getByRole('button', { name: 'Take photo' })
    await expect(shutter).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Choose photo' })).toBeVisible()
    await expect(page.locator('input[type=file][capture]')).toHaveCount(1)
    // The shutter is the old fallback: it opens the system camera.
    const chooser = page.waitForEvent('filechooser')
    await shutter.click()
    await chooser
  })
})

test.describe('demo samples @mobile', () => {
  test('Try a sample row sits under the scan box and D-FINE loads from this site', async ({ page }) => {
    const modelResponses: Array<{ url: string; status: number }> = []
    const huggingFace: string[] = []
    page.on('response', (response) => {
      if (response.url().includes('/models/onnx-community/dfine_n_coco-ONNX/')) {
        modelResponses.push({ url: response.url(), status: response.status() })
      }
    })
    page.on('request', (request) => {
      if (/huggingface\.co/.test(request.url()) && /dfine/i.test(request.url())) huggingFace.push(request.url())
    })
    await page.goto('/scan')
    const row = page.getByRole('group', { name: 'Try a sample' })
    await expect(row).toBeVisible()
    await expect(row.getByRole('button')).toHaveCount(8)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, 'the sample row must scroll inside itself, not widen the page').toBeLessThanOrEqual(0)
    const scanBox = await page.locator('.scan-preview').first().boundingBox()
    const rowBox = await row.boundingBox()
    expect((rowBox?.y ?? 0) >= (scanBox?.y ?? 0) + (scanBox?.height ?? 0)).toBe(true)
    await expect
      .poll(() => modelResponses.some((r) => r.url.endsWith('model_fp16.onnx')), { timeout: 60_000 })
      .toBe(true)
    expect(modelResponses.filter((r) => r.status >= 400)).toEqual([])
    expect(huggingFace).toEqual([])
  })

  test('Try a demo opens the credited samples and Back to camera returns', async ({ page }) => {
    await page.addInitScript(recordStreams)
    await page.goto('/scan')
    await expectPlaying(page)
    await page.getByRole('button', { name: 'Try a demo' }).click()
    await expect(page).toHaveURL(/#demo$/)
    await expect(page.locator('.demo-sample')).toHaveCount(8)
    await expect(page.locator('.demo-credits li')).toHaveCount(8)
    await expect(page.getByLabel('Live camera preview')).toHaveCount(0)
    await expect.poll(() => liveTrackCount(page)).toBe(0)
    await page.getByRole('button', { name: 'Back to camera' }).click()
    await expect(page.locator('.demo-sample')).toHaveCount(0)
    await expectPlaying(page)
  })
})

test.describe('desktop scanner @desktop', () => {
  test('/scan#demo opens the credited samples, Back to upload returns', async ({ page }) => {
    await page.goto('/scan#demo')
    await expect(page.getByRole('tab')).toHaveCount(0)
    await expect(page.locator('.demo-sample')).toHaveCount(8)
    await expect(page.locator('.demo-credits li')).toHaveCount(8)
    await page.getByRole('button', { name: 'Back to upload' }).click()
    await expect(page.locator('.demo-sample')).toHaveCount(0)
    await expect(page).not.toHaveURL(/#demo/)
    await expect(page.getByRole('group', { name: 'Try a sample' })).toHaveCount(0)
    await expect(page.getByText('Drop a photo here')).toBeVisible()
  })

  test('Try a demo button shows the samples under no tabs', async ({ page }) => {
    await page.goto('/scan')
    await expect(page.getByRole('tab')).toHaveCount(0)
    await page.getByRole('button', { name: 'Try a demo' }).click()
    await expect(page).toHaveURL(/#demo$/)
    await expect(page.locator('.demo-sample')).toHaveCount(8)
  })

  test('drop box: Choose photo sits inside the box, is black, and opens the picker', async ({ page }) => {
    await page.goto('/scan')
    const zone = page.locator('.scan-dropzone')
    await expect(zone).toBeVisible()
    await expect(zone.getByText('Drop a photo here')).toBeVisible()
    await expect(zone.getByText('or paste with')).toBeVisible()
    await expect(zone.locator('kbd')).toHaveCount(2)
    const choose = zone.getByRole('button', { name: 'Choose photo' })
    await expect(choose).toBeVisible()
    await expectBlackButton(choose)
    const zoneBox = await zone.boundingBox()
    const buttonBox = await choose.boundingBox()
    expect(buttonBox!.y + buttonBox!.height).toBeLessThanOrEqual(zoneBox!.y + zoneBox!.height)
    // Only one Choose photo on the page, and the white Try a demo sits below the box.
    await expect(page.getByRole('button', { name: 'Choose photo' })).toHaveCount(1)
    const demo = page.getByRole('button', { name: 'Try a demo' })
    expect((await demo.boundingBox())!.y).toBeGreaterThanOrEqual(zoneBox!.y + zoneBox!.height)
    const buttonChooser = page.waitForEvent('filechooser')
    await choose.click()
    await buttonChooser
    // Clicking elsewhere in the box opens the picker too.
    const boxChooser = page.waitForEvent('filechooser')
    await zone.click({ position: { x: 40, y: 40 } })
    await boxChooser
  })

  test('drop box: dropping an image file still starts a scan', async ({ page }) => {
    await page.goto('/scan')
    await expect(page.locator('.scan-dropzone')).toBeVisible()
    await page.evaluate(async () => {
      const response = await fetch('/demo-samples/ranger1.jpg')
      const file = new File([await response.blob()], 'ranger1.jpg', { type: 'image/jpeg' })
      const data = new DataTransfer()
      data.items.add(file)
      for (const type of ['dragenter', 'dragover', 'drop']) {
        window.dispatchEvent(new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true }))
      }
    })
    await expect(page.locator('.scan-dropzone')).toHaveCount(0)
    await expect(page.locator('.scan-preview-full')).toBeVisible()
  })

  test('stays file-only and never asks for the camera', async ({ page }) => {
    await page.addInitScript(recordStreams)
    await page.goto('/scan')
    await expect(page.getByText('Drop a photo here')).toBeVisible()
    await expectSquareScanBox(page, 560)
    await expect(page.getByRole('button', { name: 'Choose photo' })).toBeVisible()
    await expect(page.getByLabel('Live camera preview')).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { __gumCalls: number }).__gumCalls)).toBe(0)
  })

  test('keeps camera=(self) in Permissions-Policy', async ({ request }) => {
    const response = await request.get('/scan')
    expect(response.headers()['permissions-policy']).toContain('camera=(self)')
  })
})
