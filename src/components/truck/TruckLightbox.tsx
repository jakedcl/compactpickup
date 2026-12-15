'use client'

import { useEffect, useRef, useState } from 'react'
import SanityImage from '@/components/SanityImage'
import { Button, IconButton } from '@/components/ui/ds-index'
import { dsFocusRing } from '@/components/ui/ds-focus'
import { dsCn } from '@/components/ui/ds-cn'
import type { SanityImageValue } from '@/lib/sanityImage'

export type GalleryImage = SanityImageValue & {
  alt?: string | null
  caption?: string | null
}

export default function TruckLightbox({
  images,
  index,
  onClose,
  onIndex,
}: {
  images: GalleryImage[]
  index: number
  onClose: () => void
  onIndex: (index: number) => void
}) {
  const image = images[index]
  const startX = useRef<number | null>(null)
  const [live, setLive] = useState('')

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onIndex((index + 1) % images.length)
      if (event.key === 'ArrowLeft') onIndex((index - 1 + images.length) % images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [index, images.length, onClose, onIndex])

  useEffect(() => {
    setLive(`Photo ${index + 1} of ${images.length}`)
  }, [index, images.length])

  if (!image?.asset?._ref) return null

  function step(delta: number) {
    onIndex((index + delta + images.length) % images.length)
  }

  return (
  <div
    className="ds-lightbox-root fixed inset-0 z-[var(--z-ds-dialog)] flex flex-col bg-ds-ink/90 font-ds-sans text-ds-surface motion-reduce:animate-none"
    role="dialog"
    aria-modal="true"
    aria-label="Photo gallery"
    onTouchStart={(event) => {
      startX.current = event.changedTouches[0]?.clientX ?? null
    }}
    onTouchEnd={(event) => {
      if (startX.current == null) return
      const delta = (event.changedTouches[0]?.clientX ?? startX.current) - startX.current
      if (delta > 48) step(-1)
      if (delta < -48) step(1)
      startX.current = null
    }}
  >
    <div className="flex items-center justify-between gap-2 px-4 py-3">
      <p className="m-0 text-ds-chip text-ds-muted" aria-live="polite">
        {live || `${index + 1} / ${images.length}`}
      </p>
      <Button type="button" variant="secondary" size="sm" onClick={onClose}>
        Close
      </Button>
    </div>
    <div className="relative flex flex-1 items-center justify-center px-4 pb-4">
      {images.length > 1 ? (
        <IconButton
          type="button"
          variant="ghost"
          label="Previous photo"
          className={dsCn('absolute left-2 z-10 border-ds-line/40 bg-ds-surface/10 text-ds-surface', dsFocusRing)}
          onClick={() => step(-1)}
        >
          ‹
        </IconButton>
      ) : null}
      <div className="ds-lightbox-photo">
        <SanityImage
          image={image}
          alt={image.alt || 'Truck photo'}
          sizes="100vw"
          width={1600}
          height={1000}
          className="max-h-[min(70vh,640px)] w-auto max-w-full object-contain"
          eager
        />
      </div>
      {images.length > 1 ? (
        <IconButton
          type="button"
          variant="ghost"
          label="Next photo"
          className={dsCn('absolute right-2 z-10 border-ds-line/40 bg-ds-surface/10 text-ds-surface', dsFocusRing)}
          onClick={() => step(1)}
        >
          ›
        </IconButton>
      ) : null}
    </div>
    {image.caption ? (
      <p className="min-w-0 px-4 pb-4 text-center text-ds-body text-ds-muted [overflow-wrap:anywhere] [word-break:break-word]">{image.caption}</p>
    ) : null}
  </div>
  )
}