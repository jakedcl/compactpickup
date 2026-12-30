import 'server-only'

import * as Sentry from '@sentry/nextjs'
import { sentryEnabled } from '@/lib/sentry-options'

export type SentryArea = 'scanner' | 'scanner-submit' | 'binder-auth' | 'admin-upload' | 'admin' | 'mcp'

/** Visitor-facing scanner outcomes that are not bugs and should not create Sentry noise. */
export const SCANNER_EXPECTED_ERROR_CODES = new Set([
  'origin',
  'invalid',
  'stale_model',
  'rate',
  'busy',
  'consent',
  'size',
  'type',
  'truck',
])

export function shouldReportScannerErrorCode(code: string): boolean {
  return !SCANNER_EXPECTED_ERROR_CODES.has(code)
}

export function captureServerException(
  error: unknown,
  context: { area: SentryArea; operation?: string },
): void {
  if (!sentryEnabled()) return
  const err = error instanceof Error ? error : new Error(String(error))
  Sentry.withScope((scope) => {
    scope.setTag('area', context.area)
    if (context.operation) scope.setTag('operation', context.operation)
    Sentry.captureException(err)
  })
}

/** Report handled scan/submit failures (e.g. offline) without changing the API response. */
export function reportScannerApiFailure(
  errorCode: string,
  message: string,
  area: 'scanner' | 'scanner-submit',
): void {
  if (!shouldReportScannerErrorCode(errorCode)) return
  captureServerException(new Error(message), { area, operation: errorCode })
}