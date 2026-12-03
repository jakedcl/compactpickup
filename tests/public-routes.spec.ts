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
  })
}