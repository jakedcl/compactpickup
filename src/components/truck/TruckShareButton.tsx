'use client'

import { useCallback, useState } from 'react'
import { Button } from '@/components/ui/ds-index'
import { dsCn } from '@/components/ui/ds-cn'

type TruckShareButtonProps = {
  title: string
  url: string
}

function ShareGlyph() {
  return (
    <svg aria-hidden className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  )
}

/** Web Share API with clipboard fallback and a brief confirmation. */
export function TruckShareButton({ title, url }: TruckShareButtonProps) {
  const [copied, setCopied] = useState(false)

  const share = useCallback(async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copy this link', url)
    }
  }, [title, url])

  return (
    <div className="relative min-w-0 flex-1">
      <Button
        type="button"
        variant="secondary"
        fullWidth
        className="cursor-pointer gap-2"
        aria-label="Share this truck"
        onClick={() => void share()}
      >
        <ShareGlyph />
        Share
      </Button>
      <span
        role="status"
        aria-live="polite"
        className={dsCn(
          'ds-share-toast pointer-events-none absolute -top-9 left-1/2 z-10 whitespace-nowrap rounded-ds-sm border border-ds-line bg-ds-surface px-2 py-1 text-ds-meta font-medium text-ds-ink shadow-ds-card motion-reduce:transition-none',
          copied && 'is-visible',
        )}
      >
        {copied ? 'Link copied' : ''}
      </span>
    </div>
  )
}