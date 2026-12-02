import type { Metadata } from 'next'
import { Suspense } from 'react'
import BrowseDeck from '@/components/BrowseDeck'
import { Skeleton } from '@/components/ui/ds-index'
import { getCatalog } from '@/lib/getCatalog'
import { buildShareMetadata } from '@/lib/metadata'

export const revalidate = 3600

export const metadata: Metadata = buildShareMetadata({
  title: 'Find a truck · Compact Pickup',
  description: 'Search and filter compact and mid-size pickups by year, drivetrain, engine, and market.',
  path: '/browse',
})

function BrowseFallback() {
  return (
    <main className="font-ds-sans text-ds-ink">
      <div className="mx-auto max-w-[1240px] px-4 py-8 md:px-8">
        <Skeleton className="mb-2 h-9 w-48" />
        <Skeleton className="mb-8 h-5 w-full max-w-md" />
        <Skeleton className="mb-4 h-11 w-full max-w-xs" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/3] w-full rounded-ds-md" />
          ))}
        </div>
      </div>
    </main>
  )
}

function BrowseMessage({ message }: { message: string }) {
  return (
    <main className="font-ds-sans text-ds-ink">
      <div className="mx-auto max-w-[1240px] px-4 py-8 md:px-8">
        <h1 className="text-ds-h1 font-semibold tracking-tight">Browse trucks</h1>
        <p className="mt-4 text-ds-body text-ds-muted">{message}</p>
      </div>
    </main>
  )
}

export default async function BrowsePage() {
  try {
    const trucks = await getCatalog()
    return (
      <Suspense fallback={<BrowseFallback />}>
        <BrowseDeck trucks={trucks} />
      </Suspense>
    )
  } catch {
    return <BrowseMessage message="Could not load the trucks." />
  }
}