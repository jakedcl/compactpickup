import assert from 'node:assert/strict'
import test from 'node:test'
import { SCANNER_EXPECTED_ERROR_CODES, shouldReportScannerErrorCode } from './sentry-report'

test('expected scanner API outcomes are not reported to Sentry', () => {
  for (const code of SCANNER_EXPECTED_ERROR_CODES) {
    assert.equal(shouldReportScannerErrorCode(code), false, code)
  }
})

test('unexpected scanner failures (e.g. offline) are reported', () => {
  assert.equal(shouldReportScannerErrorCode('offline'), true)
})