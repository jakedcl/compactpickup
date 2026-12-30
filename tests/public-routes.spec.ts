import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { PUBLIC_ROUTES, PUBLIC_VIEWPORTS, SCREENSHOT_ROOT, smokePublicPage } from './public-smoke'

test.describe('redesign extras', () => {
  test('truck page shows share control in summary card', async ({ page }) => {
    await page.goto('/subaru/subaru-brat')
    await expect(page.getByRole('button', { name: 'Share this truck' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'View specs' })).toBeVisible()
  })

  test('truck page shows hero photo credit when caption is set', async ({ page }) => {
    await page.goto('/toyota/t100')
    await expect(page.getByText(/via Wikimedia Commons/, { exact: false })).toBeVisible()
  })

  test('browse table view lists truck rows from Sanity', async ({ page }) => {
    await page.goto('/browse?view=table')
    await expect(page.getByRole('group', { name: 'Results layout' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Table', pressed: true })).toBeVisible()
    const table = page.getByRole('table')
    await expect(table).toBeVisible()
    const rowLinks = table.getByRole('row').filter({ has: page.getByRole('link') })
    await expect(rowLinks.first()).toBeVisible()
    const linkCount = await table.getByRole('link').count()
    expect(linkCount).toBeGreaterThan(0)
  })

  test('browse grid/table toggle updates URL', async ({ page }) => {
    await page.goto('/browse')
    await page.getByRole('button', { name: 'Table' }).click()
    await expect(page).toHaveURL(/view=table/)
    await page.getByRole('button', { name: 'Grid' }).click()
    await expect(page).not.toHaveURL(/view=table/)
  })
})

test.describe('redesign polish', () => {
  test('search fields link to scan with accessible label', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const scan = page.getByRole('link', { name: 'Scan a truck with your camera' }).first()
    await expect(scan).toBeVisible()
    await expect(scan).toHaveAttribute('href', '/scan')

    await page.goto('/browse')
    await expect(page.getByRole('link', { name: 'Scan a truck with your camera' })).toBeVisible()
  })

  test('browse mobile toolbar hides dropdowns and keeps a full-width search', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/browse')
    const search = page.getByRole('combobox', { name: 'Search' })
    await expect(search).toBeVisible()
    const searchBox = await search.boundingBox()
    expect(searchBox).toBeTruthy()
    expect(searchBox!.width).toBeGreaterThan(300)

    const filters = page.getByRole('button', { name: 'Filters', exact: true })
    await expect(filters).toBeVisible()
    await expect(page.getByRole('button', { name: 'Maker filters' })).toBeHidden()
    await expect(page.getByRole('group', { name: 'Results layout' })).toBeVisible()

    await filters.click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
    await page.getByRole('button', { name: 'Close', exact: true }).click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toHaveCount(0)

    await page.setViewportSize({ width: 768, height: 1024 })
    await expect(page.getByRole('button', { name: 'Filters', exact: true })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Maker filters' })).toBeVisible()
  })

  test('buttons and links use pointer cursor', async ({ page }) => {
    await page.goto('/styleguide#buttons')
    await page.waitForSelector('#buttons')
    const primaryCursor = await page.getByRole('button', { name: 'Primary' }).evaluate((el) => getComputedStyle(el).cursor)
    expect(primaryCursor).toBe('pointer')
    const navLinkCursor = await page.getByRole('link', { name: 'Buttons' }).evaluate((el) => getComputedStyle(el).cursor)
    expect(navLinkCursor).toBe('pointer')
  })
})

for (const viewport of PUBLIC_VIEWPORTS) {
  test.describe(`public routes @ ${viewport.id}px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
    })

    for (const route of PUBLIC_ROUTES) {
      test(`${route.name} smoke`, async ({ page }) => {
        await smokePublicPage(page, route, viewport.id)
      })

      test(`${route.name} screenshot`, async ({ page }) => {
        await smokePublicPage(page, route, viewport.id, { screenshot: true })
      })
    }

    test('browse table screenshot', async ({ page }) => {
      await smokePublicPage(
        page,
        { name: 'browse-table', path: '/browse?view=table', status: 200 },
        viewport.id,
        { screenshot: true },
      )
    })

    test('truck share screenshot', async ({ page }) => {
      await page.goto('/subaru/subaru-brat', { waitUntil: 'load' })
      await expect(page.getByRole('button', { name: 'Share this truck' })).toBeVisible()
      const dir = path.join(SCREENSHOT_ROOT, viewport.id)
      mkdirSync(dir, { recursive: true })
      const card = page.locator('aside').filter({ has: page.getByRole('button', { name: 'Share this truck' }) })
      await card.screenshot({ path: path.join(dir, 'truck-share-summary.png') })
    })

    test('truck hero credit screenshot', async ({ page }) => {
      await page.goto('/toyota/t100', { waitUntil: 'load' })
      await expect(page.getByText(/via Wikimedia Commons/, { exact: false })).toBeVisible()
      const dir = path.join(SCREENSHOT_ROOT, viewport.id)
      mkdirSync(dir, { recursive: true })
      const gallery = page.locator('figure').filter({ has: page.getByText(/via Wikimedia Commons/) })
      await gallery.screenshot({ path: path.join(dir, 'truck-hero-credit.png') })
    })

    test('mcp playground result screenshot', async ({ page }) => {
      await page.goto('/mcp', { waitUntil: 'load' })
      await page.getByRole('button', { name: 'Run tool' }).click()
      await expect(page.getByText('Formatted result')).toBeVisible({ timeout: 20_000 })
      const dir = path.join(SCREENSHOT_ROOT, viewport.id)
      mkdirSync(dir, { recursive: true })
      await page.screenshot({ path: path.join(dir, 'mcp-playground.png'), fullPage: true })
    })
  })
}

type Budget = { tape: number; pins: number; sticker: number; stamp: number; total: number }

/** Per-screen identity budget (docs/internal/shop-tape/README.md). Active-filter tape chips are added on Browse. */
const BUDGETS: Array<{ name: string; path: string; budget: Budget; turbo?: boolean }> = [
  { name: 'home', path: '/', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: 'browse', path: '/browse', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: 'browse (2 filters)', path: '/browse?decade=1970,1980', budget: { tape: 4, pins: 0, sticker: 0, stamp: 0, total: 4 } },
  { name: 'truck with turbo', path: '/jeep/jeep-comanche', budget: { tape: 2, pins: 0, sticker: 1, stamp: 1, total: 4 }, turbo: true },
  { name: 'truck without turbo', path: '/toyota/t100', budget: { tape: 2, pins: 0, sticker: 1, stamp: 1, total: 4 }, turbo: false },
  { name: 'maker', path: '/subaru', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: 'timeline', path: '/timeline', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: 'game', path: '/game', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: 'scan', path: '/scan', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: 'mcp', path: '/mcp', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: 'styleguide', path: '/styleguide', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
  { name: '404', path: '/subaru/__compactpickup-phase0-missing__', budget: { tape: 2, pins: 0, sticker: 0, stamp: 0, total: 2 } },
]
const FIRST_VIEWPORT_MAX: Record<string, number> = { '390': 3, '1440': 4 }

for (const viewport of PUBLIC_VIEWPORTS) {
  test.describe(`shop tape identity budget @ ${viewport.id}px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
    })

    for (const entry of BUDGETS) {
      test(`${entry.name} stays within budget`, async ({ page }) => {
        await page.goto(entry.path, { waitUntil: 'load' })
        await page.waitForTimeout(entry.path === '/' ? 2500 : 800)
        const found = await page.evaluate((vh) => {
          const out = { tape: 0, pins: 0, sticker: 0, stamp: 0, inFirstView: 0, cards: 0, cardTape: 0, cardSticker: 0, stickerTexts: [] as string[] }
          out.cards = document.querySelectorAll('a.st-card').length
          document.querySelectorAll<HTMLElement>('[data-identity]').forEach((el) => {
            const rect = el.getBoundingClientRect()
            if (rect.width === 0 || rect.height === 0) return
            const kind = el.dataset.identity as 'tape' | 'pins' | 'sticker' | 'stamp'
            // Card tape and stickers follow each truck's own data and are not capped; they are checked against the catalog below.
            if (el.closest('a.st-card')) {
              if (kind === 'tape') out.cardTape += 1
              if (kind === 'sticker') out.cardSticker += 1
              if (kind === 'sticker') out.stickerTexts.push(el.textContent?.trim() ?? '')
              return
            }
            out[kind] += 1
            if (rect.top < vh && rect.bottom > 0) out.inFirstView += 1
            if (kind === 'sticker') out.stickerTexts.push(el.textContent?.trim() ?? '')
          })
          return out
        }, viewport.height)

        const total = found.tape + found.pins + found.sticker + found.stamp
        expect(found.tape, 'tape').toBeLessThanOrEqual(entry.budget.tape)
        expect(found.pins, 'photos are not taped up (no pins)').toBeLessThanOrEqual(entry.budget.pins)
        expect(found.sticker, 'stickers').toBeLessThanOrEqual(entry.budget.sticker)
        expect(found.stamp, 'stamp').toBeLessThanOrEqual(entry.budget.stamp)
        expect(total, 'total').toBeLessThanOrEqual(entry.budget.total)
        expect(found.inFirstView, 'identity elements in first viewport').toBeLessThanOrEqual(FIRST_VIEWPORT_MAX[viewport.id])
        for (const text of found.stickerTexts) expect(text).toBe('Turbo')
        if (entry.path === '/browse') {
          // Every truck shows the tape and sticker its own data supports: nothing is capped or skipped.
          const catalog = (await (await page.request.get('/api/catalog')).json()) as Array<{ years: string; start: number | null; rank: { engine: string } }>
          const withYears = catalog.filter((truck) => truck.start !== null || /\d{4}/.test(truck.years)).length
          const withTurbo = catalog.filter((truck) => truck.rank.engine.includes('turbo')).length
          expect(found.cards, 'cards').toBe(catalog.length)
          expect(found.cardTape, 'year tape on every truck that has years').toBe(withYears)
          expect(found.cardSticker, 'Turbo sticker on every turbo truck').toBe(withTurbo)
        }
        if (entry.turbo !== undefined) {
          const mainText = await page.evaluate(() => {
            const main = document.querySelector('main')?.cloneNode(true) as HTMLElement
            main.querySelectorAll('[data-identity]').forEach((node) => node.remove())
            return main.textContent ?? ''
          })
          expect(found.sticker === 1, 'sticker only when the engine data says turbo').toBe(/turbo/i.test(mainText))
          if (entry.turbo) expect(found.sticker).toBe(1)
        }
      })
    }
  })
}

test.describe('motion pass', () => {
  test('page enter is skipped with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/browse')
    const enter = page.locator('.ds-enter').first()
    const animation = await enter.evaluate((el) => getComputedStyle(el).animationName)
    expect(animation === 'none' || animation === '').toBeTruthy()
  })

  test('mobile menu and filter sheet respond to Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/browse')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Menu' })).toHaveCount(0, { timeout: 3000 })

    await page.getByRole('button', { name: 'Filters', exact: true }).click()
    await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Filters' })).toHaveCount(0, { timeout: 3000 })
  })

  test('global search dialog traps focus and closes with Escape', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Search catalog' }).click()
    const dialog = page.getByRole('dialog', { name: 'Find a truck' })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0, { timeout: 3000 })
  })
})

test.describe('shop tape interaction', () => {
  test('card link and tape chip use pointer cursor', async ({ page }) => {
    await page.goto('/browse?decade=1970')
    const chip = page.getByRole('button', { name: /Remove filter/ }).first()
    await expect(chip).toBeVisible()
    expect(await chip.evaluate((el) => getComputedStyle(el).cursor)).toBe('pointer')
    const card = page.locator('a.st-card').first()
    expect(await card.evaluate((el) => getComputedStyle(el).cursor)).toBe('pointer')
  })

  test('tape chip is a 44px button that removes its filter', async ({ page }) => {
    await page.goto('/browse?decade=1970')
    const chip = page.getByRole('button', { name: 'Remove filter 1970s' })
    const box = await chip.boundingBox()
    expect(Math.round(box?.height ?? 0)).toBeGreaterThanOrEqual(44)
    await chip.click()
    await expect(page).not.toHaveURL(/decade=/)
  })

  test('cards lift on hover and stay still with reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/browse')
    const card = page.locator('a.st-card').first()
    await card.hover()
    await page.waitForTimeout(400)
    expect(await card.evaluate((el) => getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 0, -4)')

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.mouse.move(0, 0)
    await card.hover()
    await page.waitForTimeout(100)
    const reduced = await card.evaluate((el) => {
      const style = getComputedStyle(el)
      return { transform: style.transform, duration: parseFloat(style.transitionDuration) }
    })
    expect(reduced.transform).toBe('none')
    expect(reduced.duration).toBe(0)
  })
})

test.describe('truck page overflow at 390px', () => {
  test('every catalog truck page fits the viewport width', async ({ page }) => {
    test.setTimeout(240_000)
    await page.setViewportSize({ width: 390, height: 844 })

    const catalogResponse = await page.request.get('/api/catalog')
    expect(catalogResponse.ok()).toBeTruthy()
    const catalog = (await catalogResponse.json()) as Array<{ href?: string }>
    const hrefs = [...new Set(catalog.map((truck) => truck.href).filter((href): href is string => Boolean(href)))]
      .filter((href) => href.split('/').filter(Boolean).length === 2)
      .sort()
    expect(hrefs.length, 'catalog should list truck pages').toBeGreaterThan(20)

    const overflows: string[] = []
    for (const href of hrefs) {
      const response = await page.goto(href, { waitUntil: 'load' })
      expect(response?.ok() ?? false, `${href} should load`).toBeTruthy()
      const result = await page.evaluate(() => {
        const root = document.documentElement
        const limit = root.clientWidth
        const offenders: string[] = []
        if (root.scrollWidth > limit) {
          document.querySelectorAll('body *').forEach((node) => {
            if (!(node instanceof HTMLElement)) return
            const rect = node.getBoundingClientRect()
            if (rect.width <= 0 || rect.height <= 0) return
            if (rect.right <= limit + 1 && rect.width <= limit + 1) return
            const name = `${node.tagName.toLowerCase()}${node.className ? '.' + String(node.className).trim().split(/\s+/).slice(0, 3).join('.') : ''}`
            offenders.push(`${name} width=${Math.round(rect.width)} right=${Math.round(rect.right)}`)
          })
        }
        return { scrollWidth: root.scrollWidth, clientWidth: limit, offenders: offenders.slice(0, 8) }
      })
      if (result.scrollWidth > result.clientWidth) {
        overflows.push(
          `${href}: scrollWidth ${result.scrollWidth} > clientWidth ${result.clientWidth}` +
            (result.offenders.length ? ` (${result.offenders.join('; ')})` : ''),
        )
      }
    }

    expect(overflows, `${overflows.length} of ${hrefs.length} truck pages overflowed at 390px:\n${overflows.join('\n')}`).toEqual([])
  })
})
