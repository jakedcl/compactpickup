'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import SanityImage from '@/components/SanityImage'
import { DataSticker } from '@/components/ui/ds-index'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import { imageAlt } from '@/lib/imageAlt'
import type { SanityImageValue } from '@/lib/sanityImage'
import TruckLightbox, { type GalleryImage } from '@/components/truck/TruckLightbox'
import { prefersReducedMotion } from '@/lib/prefersReducedMotion'

/** Tallest the main photo gets; wider-than-tall photos fill the column, taller ones narrow to fit. */
const MAIN_MAX_HEIGHT = 'min(72vh, 640px)'

type Props = {
  photos: GalleryImage[]
  truckTitle: string
  /** Blue sticker text from cardSticker(), or null. */
  sticker?: string | null
}

export default function TruckGallery({ photos, truckTitle, sticker }: Props) {
  const [index, setIndex] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const startX = useRef<number | null>(null)
  const frameRef = useRef<HTMLButtonElement>(null)
  const [crossfade, setCrossfade] = useState(false)

  useEffect(() => {
    setCrossfade(!prefersReducedMotion())
  }, [])

  const safeIndex = photos.length ? Math.min(index, photos.length - 1) : 0
  const active = photos[safeIndex]
  const ratio =
    active?.dimensions?.width && active.dimensions.height ? active.dimensions.width / active.dimensions.height : 4 / 3

  const step = useCallback(
    (delta: number) => {
      if (!photos.length) return
      setIndex((current) => (current + delta + photos.length) % photos.length)
    },
    [photos.length],
  )

  useEffect(() => {
    const node = frameRef.current
    if (!node || photos.length < 2) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        step(1)
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        step(-1)
      }
    }
    node.addEventListener('keydown', onKey)
    return () => node.removeEventListener('keydown', onKey)
  }, [photos.length, step])

  if (!photos.length || !active?.asset?._ref) return null

  return (
    <>
      <figure className="grid gap-2">
        <div
          className="relative mx-auto w-full"
          style={{ aspectRatio: `${ratio}`, maxWidth: `calc(${MAIN_MAX_HEIGHT} * ${ratio})` }}
        >
        <button
          ref={frameRef}
          type="button"
          className={dsCn(
            'relative block h-full w-full overflow-hidden rounded-ds-md bg-ds-surface-soft',
            dsFocusRing,
          )}
          aria-label={`Open photo ${safeIndex + 1} of ${photos.length}`}
          onClick={() => setLightbox(safeIndex)}
          onTouchStart={(event) => {
            startX.current = event.changedTouches[0]?.clientX ?? null
          }}
          onTouchEnd={(event) => {
            if (startX.current == null || photos.length < 2) return
            const delta = (event.changedTouches[0]?.clientX ?? startX.current) - startX.current
            if (delta > 48) step(-1)
            if (delta < -48) step(1)
            startX.current = null
          }}
        >
          {crossfade && photos.length > 1
            ? photos.map((image, photoIndex) =>
                image.asset?._ref ? (
                  <SanityImage
                    key={image.asset._ref}
                    image={image}
                    alt={photoIndex === safeIndex ? imageAlt(image.alt, truckTitle) : ''}
                    sizes="(max-width: 900px) 100vw, 60vw"
                    fill
                    eager={photoIndex === safeIndex}
                    className={dsCn(
                      'object-contain',
                      crossfade && 'ds-gallery-crossfade',
                      photoIndex === safeIndex && 'is-active',
                    )}
                    style={{ objectPosition: 'center' }}
                  />
                ) : null,
              )
            : (
              <SanityImage
                image={active}
                alt={imageAlt(active.alt, truckTitle)}
                sizes="(max-width: 900px) 100vw, 60vw"
                fill
                eager
                className="object-contain"
                style={{ objectPosition: 'center' }}
              />
            )}
          {photos.length > 1 ? (
            <span
              className="pointer-events-none absolute bottom-2.5 right-2.5 z-[2] rounded-ds-sm bg-ds-ink/75 px-2 py-0.5 font-ds-sans text-ds-meta text-ds-surface"
              aria-hidden
            >
              {safeIndex + 1} / {photos.length}
            </span>
          ) : null}
        </button>
        {sticker ? <DataSticker inset className="st-sticker--left">{sticker}</DataSticker> : null}
        </div>

        {active.caption?.trim() ? (
          <figcaption className="min-w-0 text-ds-body leading-snug text-ds-muted [overflow-wrap:anywhere] [word-break:break-word]">{active.caption.trim()}</figcaption>
        ) : null}

        {photos.length > 1 ? (
          <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-0.5" role="list" aria-label="Gallery thumbnails">
            {photos.map((image, thumbIndex) => (
              <button
                key={image.asset?._ref || `thumb-${thumbIndex}`}
                type="button"
                role="listitem"
                aria-label={`Show photo ${thumbIndex + 1}`}
                aria-current={thumbIndex === safeIndex}
                className={dsCn(
                  'relative box-border h-[4.5rem] w-[5.25rem] shrink-0 snap-start overflow-hidden rounded-ds-md bg-ds-surface-soft',
                  'border-2 motion-safe:transition-colors motion-safe:duration-[var(--duration-ds-fast)]',
                  thumbIndex === safeIndex ? 'border-ds-ink' : 'border-transparent',
                  dsFocusRing,
                )}
                onClick={() => setIndex(thumbIndex)}
              >
                <SanityImage
                  image={image}
                  alt=""
                  sizes="84px"
                  fill
                  cropRatio={4 / 3}
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </figure>

      {lightbox !== null ? (
        <TruckLightbox
          images={photos as SanityImageValue[]}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onIndex={setLightbox}
        />
      ) : null}
    </>
  )
}