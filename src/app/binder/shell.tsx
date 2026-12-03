import type { ReactNode } from 'react'
import Link from 'next/link'
import './binder.css'

export function BinderShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="binder-root min-h-dvh bg-ds-surface font-ds-sans text-ds-body text-ds-ink antialiased">
      <a
        className="sr-only left-4 top-4 z-[var(--z-ds-dialog)] rounded-ds-md bg-ds-ink px-4 py-2 font-ds-sans text-ds-body text-ds-surface focus:not-sr-only focus:absolute focus:outline-2 focus:outline-offset-2 focus:outline-ds-accent"
        href="#content"
      >
        Skip to content
      </a>
      <header className="binder-bar border-b border-ds-line bg-ds-surface-soft">
        <p className="binder-bar-brand m-0">
          <Link href="/" className="text-ds-ink no-underline hover:text-ds-accent">
            Compact Pickup
          </Link>
        </p>
        <p className="binder-bar-title m-0 font-ds-mono text-ds-meta uppercase tracking-wide text-ds-muted">
          Binder
        </p>
      </header>
      <main id="content" className="binder-main">
        <div className={wide ? 'binder-wrap binder-wide' : 'binder-wrap binder-narrow'}>{children}</div>
      </main>
    </div>
  )
}