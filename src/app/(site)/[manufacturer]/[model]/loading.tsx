import { Skeleton } from '@/components/ui/ds-index'

export default function Loading() {
  return (
    <main className="mx-auto max-w-[77.5rem] px-4 py-6 md:px-8">
      <Skeleton className="mb-6 h-4 w-48 rounded-ds-sm" />
      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <Skeleton className="aspect-[4/3] w-full max-w-2xl rounded-ds-md" />
        <Skeleton className="h-80 w-full rounded-ds-lg" />
      </div>
      <Skeleton className="mt-10 h-40 w-full rounded-ds-md" />
    </main>
  )
}