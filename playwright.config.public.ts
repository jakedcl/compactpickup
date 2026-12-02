import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? 'xbw6uf6e'
const sanityDataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
const port = 3458

const chromePath =
  process.env.CHROME_PATH ??
  (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)

export default defineConfig({
  testDir: 'tests',
  testMatch: 'public-routes.spec.ts',
  timeout: 90_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    ...(chromePath ? { launchOptions: { executablePath: chromePath } } : {}),
  },
  webServer: {
    command: `NEXT_PUBLIC_SANITY_PROJECT_ID=${sanityProjectId} NEXT_PUBLIC_SANITY_DATASET=${sanityDataset} npm run start -- --port ${port}`,
    url: `http://127.0.0.1:${port}/`,
    timeout: 180_000,
    reuseExistingServer: false,
  },
})