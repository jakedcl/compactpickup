import { filterTrucks, type CatalogTruck, type TruckFilters } from '@/lib/catalog'

/** Trucks matching current filters plus this option toggled on (multi-select OR within a dimension). */
export function countForFilterOption(
  trucks: CatalogTruck[],
  filters: TruckFilters,
  key: keyof Omit<TruckFilters, 'q'>,
  value: string,
): number {
  const selected = filters[key]
  const next = selected.includes(value) ? selected : [...selected, value]
  return filterTrucks(trucks, { ...filters, [key]: next }).length
}