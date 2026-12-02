import Link from 'next/link'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing, dsTouchMin } from '@/components/ui/ds-focus'

export function SearchScanLink({ className }: { className?: string }) {
  return (
    <Link
      href="/scan"
      aria-label="Scan a truck with your camera"
      className={dsCn(
        'inline-flex shrink-0 items-center justify-center rounded-ds-md text-ds-muted hover:bg-ds-surface-soft hover:text-ds-ink',
        dsTouchMin,
        dsFocusRing,
        className,
      )}
    >
      <CameraIcon />
    </Link>
  )
}

function CameraIcon() {
  return (
    <svg
      width={27}
      height={27}
      viewBox="0 0 24 24"
      fill="none"
      className="block"
      aria-hidden
    >
      <path
        d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <rect x="7" y="9" width="10" height="6" rx="1" stroke="currentColor" strokeWidth="2.25" />
    </svg>
  )
}