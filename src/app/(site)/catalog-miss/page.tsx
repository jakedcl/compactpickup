import type { Metadata } from 'next'
import TapeBlank from '@/components/TapeBlank'

export const metadata: Metadata = {
  title: 'Page not found · Compact Pickup',
  description: 'That page is not in the catalog.',
  robots: { index: false, follow: false },
}

export default function CatalogMissPage() {
  return <TapeBlank />
}