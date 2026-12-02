import type { CatalogTruck } from '@/lib/catalog'

export type RelatedCatalogEntry = Pick<CatalogTruck, 'href' | 'image' | 'alt' | 'years'>