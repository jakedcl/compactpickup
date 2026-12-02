import { test } from '@playwright/test'
import { PUBLIC_ROUTES, PUBLIC_VIEWPORTS, smokePublicPage } from './public-smoke'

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