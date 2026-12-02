import type { Metadata } from 'next'
import CatalogNotFound from '@/components/catalog/CatalogNotFound'

export const metadata: Metadata = {
  title: 'Page not found · Compact Pickup',
  description: 'That page is not in the catalog.',
}

export default function NotFound() {
  return <CatalogNotFound />
}