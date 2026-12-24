'use client'

import * as Sentry from '@sentry/nextjs'
import { Geist, Geist_Mono } from 'next/font/google'
import { useEffect } from 'react'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <main className="bg-ds-surface font-ds-sans text-ds-body text-ds-ink antialiased">
          <div className="mx-auto max-w-xl px-4 py-8 md:px-8 md:py-12">
            <header className="mb-8 md:mb-10">
              <p className="text-ds-caption font-medium uppercase tracking-wide text-ds-muted">Error</p>
              <h1 className="mt-3 text-ds-h1 font-semibold tracking-tight text-ds-ink">Something went wrong</h1>
              <p className="mt-3 max-w-2xl text-ds-body leading-relaxed text-ds-muted">
                The page did not finish loading.
              </p>
            </header>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-ds-md bg-ds-ink px-5 py-2.5 font-ds-sans text-ds-body font-medium text-ds-surface transition-colors hover:bg-ds-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-accent"
              onClick={() => reset()}
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}