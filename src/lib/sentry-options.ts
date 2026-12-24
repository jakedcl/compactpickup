/**
 * Shared Sentry init options. The SDK stays disabled when no DSN is set,
 * so builds and previews work without Sentry env vars. Events are scrubbed of PII.
 */

import type { ErrorEvent, Event, HttpBodyCollectionTarget } from '@sentry/core'

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
const REDACT_HEADER = /^(authorization|cookie|set-cookie|x-api-key|api-key)$/i
const REDACT_USER = /^(email|ip_address|username)$/i
const REDACT_FIELD =
  /password|secret|token|api[_-]?key|dsn|embedding|fingerprint|siglip|photo|original|sha256|ip_hash/i

function scrubText(value: string): string {
  return value.replace(EMAIL_RE, '[email]').replace(/(bearer\s+)[^\s,]+/gi, '$1[redacted]')
}

function scrubUnknown(value: unknown, key?: string): unknown {
  if (key && (REDACT_HEADER.test(key) || REDACT_USER.test(key) || REDACT_FIELD.test(key))) {
    return '[redacted]'
  }
  if (typeof value === 'string') return scrubText(value)
  if (Array.isArray(value)) return value.map((item) => scrubUnknown(item))
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = scrubUnknown(v, k)
    }
    return out
  }
  return value
}

export function sentryDsn(): string | undefined {
  return process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN || undefined
}

export function sentryEnabled(): boolean {
  return Boolean(sentryDsn())
}

/** Sentry `environment`: browser reads NEXT_PUBLIC_* inlined at build from `next.config` `env`. */
export function sentryEnvironment(): string | undefined {
  return (
    process.env.SENTRY_ENVIRONMENT ||
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ||
    process.env.VERCEL_ENV ||
    process.env.NODE_ENV
  )
}

/** Sentry `release`: browser reads NEXT_PUBLIC_* inlined at build from `next.config` `env`. */
export function sentryRelease(): string | undefined {
  return (
    process.env.SENTRY_RELEASE ||
    process.env.NEXT_PUBLIC_SENTRY_RELEASE ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GITHUB_SHA
  )
}

export function scrubSentryEvent<T extends Event>(event: T): T | null {
  if (event.message) event.message = scrubText(event.message)

  if (event.exception?.values) {
    for (const item of event.exception.values) {
      if (item.value) item.value = scrubText(item.value)
    }
  }

  if (event.request) {
    delete event.request.cookies
    delete event.request.data
    delete event.request.query_string
    if (event.request.headers) {
      const headers: Record<string, string> = {}
      for (const [key, value] of Object.entries(event.request.headers)) {
        headers[key] = REDACT_HEADER.test(key) ? '[redacted]' : scrubText(String(value))
      }
      event.request.headers = headers
    }
    if (event.request.url) event.request.url = event.request.url.split('?')[0] ?? event.request.url
  }

  if (event.user) {
    delete event.user.email
    delete event.user.ip_address
    delete event.user.username
    delete event.user.id
  }

  if (event.extra) event.extra = scrubUnknown(event.extra) as typeof event.extra
  if (event.contexts) event.contexts = scrubUnknown(event.contexts) as typeof event.contexts
  if (event.breadcrumbs) {
    for (const crumb of event.breadcrumbs) {
      if (crumb.message) crumb.message = scrubText(crumb.message)
      if (crumb.data) crumb.data = scrubUnknown(crumb.data) as typeof crumb.data
    }
  }

  return event
}

export function sentryInitOptions() {
  const dsn = sentryDsn()
  return {
    dsn,
    enabled: Boolean(dsn),
    sendDefaultPii: false as const,
    tracesSampleRate: 0,
    sendClientReports: false,
    environment: sentryEnvironment(),
    release: sentryRelease(),
    dataCollection: {
      userInfo: false as const,
      cookies: false as const,
      httpHeaders: false as const,
      httpBodies: [] as HttpBodyCollectionTarget[],
      urlQueryParams: false as const,
    },
    beforeSend: (event: ErrorEvent): ErrorEvent | null => scrubSentryEvent(event),
  }
}