import { Skeleton } from '@/components/ui/ds-index'

/** Dynamic-import fallback: same square placeholder as scan/loading.tsx. */
export default function ScannerChunkLoading() {
  return (
    <Skeleton
      className="mx-auto aspect-square w-full max-w-[420px] rounded-ds-lg"
      role="status"
      aria-label="Loading scanner"
    />
  )
}