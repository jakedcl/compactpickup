'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { openGlobalSearch } from '@/components/GlobalSearch'
import { SearchGlyph } from '@/components/CatalogSearchSuggest'
import { BottomSheet, Button, IconButton, TapeTag } from '@/components/ui/ds-index'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import { useHeaderScroll } from '@/components/ui/useHeaderScroll'

const NAV = [
  { href: '/browse', label: 'Browse' },
  { href: '/timeline', label: 'Timeline' },
  { href: '/#makers', label: 'Makers' },
  { href: '/game', label: 'Game' },
  { href: '/scan', label: 'Scan' },
] as const

function NavLink({
  href,
  label,
  active,
  onNavigate,
  className,
}: {
  href: string
  label: string
  active?: boolean
  onNavigate?: () => void
  className?: string
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={dsCn(
        'relative inline-flex min-h-11 items-center rounded-ds-md px-2 text-ds-body transition-colors duration-[var(--duration-ds-fast)]',
        dsFocusRing,
        active ? 'font-medium text-ds-ink' : 'text-ds-muted hover:text-ds-ink',
        className,
      )}
      aria-current={active ? 'page' : undefined}
    >
      <span className="relative z-10">{label}</span>
      {active ? <TapeTag variant="nav" shape="c" /> : null}
    </Link>
  )
}

export default function SiteHeader() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const scrolled = useHeaderScroll()
  const home = pathname === '/'

  if (pathname === '/game') {
    return (
      <header
        data-site-shell="header"
        className="sticky top-0 z-[var(--z-ds-sticky)] border-b border-ds-line bg-ds-surface/90 font-ds-sans text-ds-ink backdrop-blur-md"
      >
        <div className="mx-auto flex h-[60px] max-w-[1240px] items-center px-4 md:px-8">
          <Link
            href="/"
            className={dsCn(
              'inline-flex h-9 items-center justify-center rounded-ds-sm border border-ds-line bg-ds-surface px-3 text-ds-chip font-medium text-ds-ink hover:bg-ds-surface-soft',
              dsFocusRing,
            )}
          >
            Exit
          </Link>
        </div>
      </header>
    )
  }

  function isActive(href: string): boolean {
    if (href === '/#makers') return home
    if (href === '/browse') return pathname === '/browse'
    if (href === '/timeline') return pathname === '/timeline'
    if (href === '/game') return pathname === '/game'
    if (href === '/scan') return pathname.startsWith('/scan')
    return pathname === href
  }

  return (
    <>
      <header
        data-site-shell="header"
        data-scrolled={scrolled}
        className="ds-header-shadow sticky top-0 z-[var(--z-ds-sticky)] border-b border-ds-line bg-ds-surface/90 font-ds-sans text-ds-ink backdrop-blur-md"
      >
        <div className="mx-auto flex h-[60px] max-w-[1240px] items-center gap-4 px-4 md:gap-5 md:px-8">
          <Link
            href="/"
            className={dsCn(
              'inline-flex min-h-11 min-w-0 shrink-0 items-center gap-2 rounded-ds-md pr-2',
              dsFocusRing,
            )}
          >
            <Image
              src="/truck-icon.png"
              alt=""
              width={24}
              height={24}
              unoptimized
              className="rounded-[7px]"
            />
            {home ? (
              <h1 className="truncate text-base font-semibold tracking-tight">Compact Pickup</h1>
            ) : (
              <span className="truncate text-base font-semibold tracking-tight">Compact Pickup</span>
            )}
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href)}
              />
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <IconButton
              type="button"
              label="Search catalog"
              variant="ghost"
              className="h-9 w-9 border border-ds-line"
              onClick={() => openGlobalSearch()}
            >
              <SearchGlyph className="h-[18px] w-[18px]" />
            </IconButton>
            <Link
              href="/scan"
              className={dsCn(
                'hidden h-9 items-center justify-center rounded-ds-sm bg-ds-ink px-3 text-ds-chip font-medium text-ds-surface hover:bg-ds-muted sm:inline-flex',
                dsFocusRing,
              )}
            >
              Scan a truck
            </Link>
            <IconButton
              type="button"
              label="Open menu"
              variant="ghost"
              className="h-9 w-9 border border-ds-line md:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <MenuIcon />
            </IconButton>
          </div>
        </div>
      </header>

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu">
        <nav className="ds-menu-stagger flex flex-col gap-1" aria-label="Mobile">
          {NAV.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              active={isActive(item.href)}
              onNavigate={() => setMenuOpen(false)}
              className="min-h-12 text-base"
            />
          ))}
        </nav>
        <div className="mt-4 flex flex-col gap-2 border-t border-ds-line pt-4">
          <Button type="button" variant="secondary" onClick={() => { setMenuOpen(false); openGlobalSearch() }}>
            Search catalog
          </Button>
          <Link
            href="/scan"
            onClick={() => setMenuOpen(false)}
            className={dsCn(
              'inline-flex min-h-11 w-full items-center justify-center rounded-ds-md bg-ds-ink px-4 text-ds-body font-medium text-ds-surface hover:bg-ds-muted',
              dsFocusRing,
            )}
          >
            Scan a truck
          </Link>
        </div>
      </BottomSheet>
    </>
  )
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}