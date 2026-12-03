import { expect, test } from '@playwright/test'
import { PUBLIC_ROUTES, PUBLIC_VIEWPORTS, smokePublicPage } from './public-smoke'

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
  })
}