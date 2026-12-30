import { expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

export type PublicRoute = {
  name: string
  path: string
  status: number
  /** Extra ms after load before assertions (hydration, search overlay). */
  settleMs?: number
}

export const PUBLIC_ROUTES: PublicRoute[] = [
  { name: 'home', path: '/', status: 200, settleMs: 2500 },
  { name: 'browse', path: '/browse', status: 200 },
  { name: 'truck-subaru-brat', path: '/subaru/subaru-brat', status: 200 },
  { name: 'maker-subaru', path: '/subaru', status: 200 },
  { name: 'timeline', path: '/timeline', status: 200 },
  { name: 'not-found', path: '/subaru/__compactpickup-phase0-missing__', status: 404 },
  { name: 'game', path: '/game', status: 200 },
  { name: 'scan', path: '/scan', status: 200 },
  { name: 'mcp', path: '/mcp', status: 200 },
  { name: 'styleguide', path: '/styleguide', status: 200 },
  { name: 'styleguide-shop-tape', path: '/styleguide/shop-tape', status: 200 },
]

export const PUBLIC_VIEWPORTS = [
  { width: 390, height: 844, id: '390' },
  { width: 1440, height: 900, id: '1440' },
] as const

export const SCREENSHOT_ROOT = path.join('tests', 'output', 'screenshots')

/** Wait until streamed route HTML and loading.tsx shells are replaced before scroll/images. */
async function waitForStreamedRouteContent(page: Page) {
  await page.waitForFunction(
    () => {
      for (const el of document.querySelectorAll('div[id^="S:"]')) {
        if (!(el instanceof HTMLElement)) continue
        if (el.hidden) return false
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden') return false
      }

      const path = window.location.pathname
      if (path === '/browse') {
        if (!document.getElementById('truck-search')) return false
        const isTable = new URLSearchParams(window.location.search).get('view') === 'table'
        if (isTable) {
          if (document.querySelectorAll('table tbody tr').length < 5) return false
          if (document.documentElement.scrollHeight < 1500) return false
        } else {
          if (document.querySelectorAll('a.st-card').length < 4) return false
          if (document.documentElement.scrollHeight < 2000) return false
        }
      }
      if (path === '/timeline') {
        if (document.querySelectorAll('.ds-timeline-row').length === 0) return false
        if (document.documentElement.scrollHeight < 2000) return false
        if (document.querySelectorAll('.ds-timeline-row img').length < 4) return false
      }

      for (const img of document.images) {
        if (img.complete) continue
        let node: HTMLElement | null = img.parentElement
        while (node) {
          if (node.hidden) return false
          const style = getComputedStyle(node)
          if (style.display === 'none' || style.visibility === 'hidden') return false
          node = node.parentElement
        }
      }
      return true
    },
    undefined,
    { timeout: 15_000 },
  )
}

async function loadImagesOnPage(page: Page) {
  await waitForStreamedRouteContent(page)
  await page.evaluate(async () => {
    const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
    const step = Math.max(window.innerHeight, 200)
    let maxY = document.documentElement.scrollHeight
    for (let pass = 0; pass < 4; pass++) {
      for (let y = 0; y <= maxY; y += step) {
        window.scrollTo(0, y)
        await delay(40)
      }
      const next = document.documentElement.scrollHeight
      if (next <= maxY) break
      maxY = next
    }
    window.scrollTo(0, 0)
    const imgs = Array.from(document.images)
    await Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) {
              resolve()
              return
            }
            const done = () => resolve()
            img.addEventListener('load', done, { once: true })
            img.addEventListener('error', done, { once: true })
          }),
      ),
    )
  })
}

function attachConsoleWatch(page: Page) {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[console] ${msg.text()}`)
  })
  page.on('pageerror', (err) => {
    errors.push(`[pageerror] ${err.message}`)
  })
  return errors
}

export async function smokePublicPage(
  page: Page,
  route: PublicRoute,
  viewportId: string,
  options?: { screenshot?: boolean },
) {
  const consoleErrors = attachConsoleWatch(page)

  const response = await page.goto(route.path, { waitUntil: 'load' })
  expect(response?.status(), `${route.path} HTTP status`).toBe(route.status)

  if (route.settleMs) {
    await page.waitForTimeout(route.settleMs)
  }

  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()

  await loadImagesOnPage(page)

  const layout = await page.evaluate(() => {
    const root = document.documentElement
    return {
      overflowX: root.scrollWidth - root.clientWidth,
      brokenImages: Array.from(document.images)
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.currentSrc || img.src),
    }
  })

  expect(layout.overflowX, 'horizontal overflow (px)').toBeLessThanOrEqual(1)
  expect(layout.brokenImages, 'broken images').toEqual([])

  const ignoredConsole = [
    // Next.js image loader dev-only noise (should not appear in production start).
    'Failed to load resource',
  ]
  const fatalConsole = consoleErrors.filter(
    (line) => !ignoredConsole.some((needle) => line.includes(needle)),
  )
  expect(fatalConsole, 'console errors').toEqual([])

  if (options?.screenshot) {
    const dir = path.join(SCREENSHOT_ROOT, viewportId)
    mkdirSync(dir, { recursive: true })
    await page.screenshot({
      path: path.join(dir, `${route.name}.png`),
      fullPage: true,
    })
  }
}