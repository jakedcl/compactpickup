import assert from 'node:assert/strict'
import test from 'node:test'
import type { Event } from '@sentry/core'
import { scrubSentryEvent, sentryDsn, sentryEnabled, sentryInitOptions } from './sentry-options'

test('Sentry stays disabled when no DSN is set', () => {
  const prevPublic = process.env.NEXT_PUBLIC_SENTRY_DSN
  const prev = process.env.SENTRY_DSN
  delete process.env.NEXT_PUBLIC_SENTRY_DSN
  delete process.env.SENTRY_DSN
  try {
    assert.equal(sentryDsn(), undefined)
    assert.equal(sentryEnabled(), false)
    assert.equal(sentryInitOptions().enabled, false)
    assert.equal(sentryInitOptions().dsn, undefined)
  } finally {
    if (prevPublic === undefined) delete process.env.NEXT_PUBLIC_SENTRY_DSN
    else process.env.NEXT_PUBLIC_SENTRY_DSN = prevPublic
    if (prev === undefined) delete process.env.SENTRY_DSN
    else process.env.SENTRY_DSN = prev
  }
})

test('scrubSentryEvent redacts emails, auth headers, cookies, bodies, embeddings and user PII', () => {
  const event = {
    message: 'Failed for jake@dcldev.com',
    exception: { values: [{ value: 'Bearer abc.token leaked' }] },
    request: {
      url: 'https://compactpickup.com/scan?email=jake@dcldev.com',
      cookies: { session: 'secret' },
      data: { embedding: [0.1, 0.2], photo: 'bytes' },
      headers: {
        Authorization: 'Bearer abc',
        Cookie: 'session=abc',
        'content-type': 'application/json',
      },
      query_string: 'email=jake@dcldev.com',
    },
    user: { email: 'jake@dcldev.com', ip_address: '1.2.3.4', username: 'jake', id: 'user-1' },
    extra: { token: 'secret', embedding_siglip: [1, 2, 3], note: 'write jake@dcldev.com' },
    breadcrumbs: [{ message: 'user jake@dcldev.com signed in', data: { authorization: 'Bearer x' } }],
  } as Event

  const cleaned = scrubSentryEvent(event)
  assert.ok(cleaned)
  assert.equal(cleaned.message, 'Failed for [email]')
  assert.equal(cleaned.exception?.values?.[0]?.value, 'Bearer [redacted] leaked')
  assert.equal(cleaned.request?.url, 'https://compactpickup.com/scan')
  assert.equal(cleaned.request?.cookies, undefined)
  assert.equal(cleaned.request?.data, undefined)
  assert.equal(cleaned.request?.headers?.Authorization, '[redacted]')
  assert.equal(cleaned.request?.headers?.Cookie, '[redacted]')
  assert.equal(cleaned.request?.headers?.['content-type'], 'application/json')
  assert.equal(cleaned.request?.query_string, 'email=[email]')
  assert.equal(cleaned.user?.email, undefined)
  assert.equal(cleaned.user?.ip_address, undefined)
  assert.equal(cleaned.user?.username, undefined)
  assert.equal(cleaned.user?.id, undefined)
  assert.equal((cleaned.extra as Record<string, unknown>).token, '[redacted]')
  assert.equal((cleaned.extra as Record<string, unknown>).embedding_siglip, '[redacted]')
  assert.equal((cleaned.extra as Record<string, unknown>).note, 'write [email]')
  assert.equal(cleaned.breadcrumbs?.[0]?.message, 'user [email] signed in')
  assert.equal((cleaned.breadcrumbs?.[0]?.data as Record<string, unknown>).authorization, '[redacted]')
})

test('Sentry init stays on error capture only', () => {
  const options = sentryInitOptions()
  assert.equal(options.tracesSampleRate, 0)
  assert.equal(options.sendClientReports, false)
  assert.equal(options.sendDefaultPii, false)
})