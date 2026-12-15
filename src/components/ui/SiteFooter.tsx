'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'

const FOOTER_NAV = [
  { href: '/browse', label: 'Browse' },
  { href: '/timeline', label: 'Timeline' },
  { href: '/#makers', label: 'Makers' },
  { href: '/game', label: 'Game' },
  { href: '/scan', label: 'Scan' },
] as const

export default function SiteFooter() {
  const pathname = usePathname()
  if (pathname === '/game') return null

  return (
    <footer
      data-site-shell="footer"
      className="mt-auto border-t border-ds-line bg-ds-surface font-ds-sans text-ds-muted"
    >
      <div className="mx-auto max-w-[1240px] px-4 py-8 md:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-ds-body font-semibold text-ds-ink">Compact Pickup</p>
            <p className="mt-2 max-w-md text-ds-body leading-relaxed">
              A catalog of compact and mid-size pickup trucks sold in the U.S.: specs, engines, photos, and
              sources on every model page.
            </p>
          </div>
          <div>
            <p className="text-ds-meta font-medium uppercase tracking-wide text-ds-muted">Explore</p>
            <nav className="mt-2 flex flex-col gap-2" aria-label="Footer">
              {FOOTER_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={dsCn(
                    'st-link inline-flex min-h-11 items-center text-ds-body text-ds-ink hover:text-ds-accent',
                    dsFocusRing,
                    'rounded-ds-sm',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <p className="text-ds-meta font-medium uppercase tracking-wide text-ds-muted">Catalog</p>
            <p className="mt-2 text-ds-body leading-relaxed">
              Spec data is cited on each model page. Sanity CMS holds catalog content; scanner photos are
              reviewed separately.
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-ds-line pt-4 text-ds-meta">
          <span>© {new Date().getFullYear()} Compact Pickup</span>
          <span>Every spec sourced on model pages</span>
        </div>
      </div>
    </footer>
  )
}