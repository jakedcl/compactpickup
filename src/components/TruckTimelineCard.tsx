'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import SanityImage from '@/components/SanityImage'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import { imageAlt } from '@/lib/imageAlt'
import { modelTitle } from '@/lib/makes'
import type { SanityImageValue } from '@/lib/sanityImage'

export interface TimelineTruck {
  _id: string
  title: string
  yearRange?: string
  productionStart?: number | null
  slug: { current: string }
  manufacturer: {
    name: string
    slug: { current: string }
  }
  images: Array<SanityImageValue & { asset: { _ref: string } }>
}

export default function TruckTimelineCard({ truck }: { truck: TimelineTruck }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    if (truck.images.length <= 1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % truck.images.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [truck.images.length])

  const currentImage = truck.images[currentImageIndex]
  const meta = [truck.manufacturer.name, truck.yearRange?.trim()].filter(Boolean).join(' · ')

  return (
    <Link
      href={`/${truck.manufacturer.slug.current}/${truck.slug.current}`}
      className={dsCn(
        'group flex h-full flex-col overflow-hidden rounded-ds-md border border-ds-line bg-ds-surface shadow-ds-card transition-colors hover:border-ds-muted',
        dsFocusRing,
      )}
    >
      <span className="relative aspect-[4/3] w-full overflow-hidden bg-ds-surface-soft">
        {currentImage?.asset?._ref ? (
          <SanityImage
            image={currentImage}
            alt={imageAlt(currentImage.alt, truck.title)}
            fill
            cropRatio={0.75}
            sizes="(max-width: 800px) 46vw, 320px"
            className="object-cover transition-transform duration-ds-base ease-ds-out motion-safe:group-hover:scale-[1.02]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-ds-meta text-ds-muted">No photo</span>
        )}
      </span>
      <span className="flex flex-col gap-0.5 p-3 md:p-4">
        {meta ? <span className="font-ds-mono text-ds-meta text-ds-muted">{meta}</span> : null}
        <span className="text-ds-body font-semibold text-ds-ink">
          {modelTitle(truck.manufacturer.name, truck.title)}
        </span>
      </span>
    </Link>
  )
}