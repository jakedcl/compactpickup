import Link from 'next/link'
import { PortableText } from '@portabletext/react'
import TruckGallery from '@/components/truck/TruckGallery'
import TruckJsonLd from '@/components/truck/TruckJsonLd'
import { catalogPortableTextComponents } from '@/components/truck/catalogPortableText'
import TruckArticlePanels from '@/components/TruckArticlePanels'
import TruckEnginePanels from '@/components/TruckEnginePanels'
import RelatedTrucks from '@/components/RelatedTrucks'
import SourceList from '@/components/SourceList'
import TruckSpecSheet from '@/components/TruckSpecSheet'
import { TruckShareButton } from '@/components/truck/TruckShareButton'
import { Stamp, TapeTag } from '@/components/ui/ds-index'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing, dsTouchMin } from '@/components/ui/ds-focus'
import { canonicalUrl } from '@/lib/metadata'
import type { RelatedCatalogEntry } from '@/components/truck/types'
import {
  extractContentImages,
  parseArticleSections,
  visibleContentBlocks,
} from '@/lib/contentSections'
import { modelTitle } from '@/lib/makes'
import { cardSticker, sourceStampText } from '@/lib/shopTape'
import { cleanSources, cleanText, contentFlags } from '@/lib/truckDisplay'
import type { TruckModel } from '@/lib/truckModel'
import { summaryCardFacts } from '@/lib/truckSummaryFacts'

export default function TruckDetail({
  truckModel,
  manufacturerSlug,
  relatedCatalog,
}: {
  truckModel: TruckModel
  manufacturerSlug: string
  relatedCatalog: Record<string, RelatedCatalogEntry | undefined>
}) {
  const summary = cleanText(truckModel.summary)
  const flags = contentFlags(truckModel)
  const visibleContent = visibleContentBlocks(truckModel.content, flags)
  const article = parseArticleSections(visibleContent)
  const photos = extractContentImages(truckModel.content)
  const facts = summaryCardFacts(truckModel, truckModel.yearRange)
  const displayTitle = modelTitle(truckModel.manufacturer?.name, truckModel.title)
  const modelSlug = truckModel.slug.current
  const shareUrl = canonicalUrl(`/${manufacturerSlug}/${modelSlug}`)
  const stamp = sourceStampText(cleanSources(truckModel.sources))
  const shareTitle = `${displayTitle} · Compact Pickup`

  return (
    <main className="font-ds-sans text-ds-ink">
      <TruckJsonLd truck={truckModel} manufacturerSlug={manufacturerSlug} modelSlug={modelSlug} />

      <div className="mx-auto w-full max-w-[77.5rem] px-4 pb-12 md:px-8">
        <nav className="py-1 text-ds-chip text-ds-muted" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/browse" className="inline-flex min-h-11 min-w-11 items-center hover:text-ds-ink">
                Browse
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`/${manufacturerSlug}`} className="inline-flex min-h-11 min-w-11 items-center hover:text-ds-ink">
                {truckModel.manufacturer.name}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <span className="font-medium text-ds-ink">{displayTitle}</span>
            </li>
          </ol>
        </nav>

        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr] lg:gap-8">
          <TruckGallery photos={photos} truckTitle={truckModel.title} sticker={cardSticker(truckModel)} />

          <aside className="rounded-ds-lg border border-ds-line bg-ds-surface p-5 shadow-ds-card lg:sticky lg:top-24 lg:self-start">
            <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:justify-between">
              <TapeTag variant="kicker">
                {[truckModel.manufacturer.name, cleanText(truckModel.yearRange)].filter(Boolean).join(' · ')}
              </TapeTag>
              {stamp ? (
                <span className="hidden shrink-0 sm:block">
                  <Stamp className="mr-1 mt-1">{stamp}</Stamp>
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 font-ds-sans text-ds-h1 font-semibold tracking-tight text-ds-ink">
              {displayTitle}
            </h1>
            {summary ? (
              <p className="mt-2 text-ds-body leading-relaxed text-ds-muted">
                {summary}
              </p>
            ) : null}

            {facts.length > 0 ? (
              <dl className="mt-4 grid grid-cols-2 gap-2">
                {facts.map((fact) => (
                  <div key={fact.label} className="rounded-ds-md bg-ds-surface-soft px-3 py-2.5">
                    <dt className="text-ds-meta text-ds-muted">{fact.label}</dt>
                    <dd className="mt-0.5 text-ds-body font-semibold text-ds-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Link
                href="#spec-sheet"
                className={dsCn(
                  'inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-ds-md bg-ds-ink px-4 text-ds-body font-medium text-ds-surface hover:bg-ds-muted',
                  dsFocusRing,
                  dsTouchMin,
                )}
              >
                View specs
              </Link>
              <TruckShareButton title={shareTitle} url={shareUrl} />
            </div>
          </aside>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-8">
          <div className="ds-stagger min-w-0 space-y-10">
            {article.overview.length > 0 ? (
              <section className="space-y-4">
                <h2 className="mb-4 mt-10 font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink first:mt-0">Overview</h2>
                <div className="space-y-3">
                  <PortableText value={article.overview} components={catalogPortableTextComponents()} />
                </div>
              </section>
            ) : null}

            <TruckSpecSheet truck={truckModel} />
            <TruckEnginePanels truck={truckModel} />
            <TruckArticlePanels
              trims={article.trims}
              cabBed={article.cabBed}
              drivetrain={article.drivetrain}
              highlights={article.highlights}
            />
          </div>

          <div className="ds-stagger min-w-0 space-y-10">
            <RelatedTrucks truck={truckModel} relatedCatalog={relatedCatalog} />
            <SourceList sources={truckModel.sources} />
          </div>
        </div>
      </div>
    </main>
  )
}