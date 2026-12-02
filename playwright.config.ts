import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

const chromePath =
  process.env.CHROME_PATH ??
  (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)

export default defineConfig({
  testDir: 'tests',
  testMatch: 'review-fit.spec.ts',
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:3457',
    ...(chromePath ? { launchOptions: { executablePath: chromePath } } : {}),
  },
  webServer: {
    command: 'REVIEW_FIT=1 npm run start -- --port 3457',
    url: 'http://127.0.0.1:3457/binder/review-fit',
    timeout: 120_000,
    reuseExistingServer: false,
  },
})
