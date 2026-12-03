import Link from 'next/link'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import type { CatalogTruck } from '@/lib/catalog'

function engineSummary(truck: CatalogTruck): string {
  return truck.engines.length ? truck.engines.join(', ') : '—'
}

/** Striped browse table (Table primitive styling, multi-column). */
export function BrowseTruckTable({ trucks }: { trucks: CatalogTruck[] }) {
  return (
    <div className="overflow-x-auto rounded-ds-md border border-ds-line">
      <table className="w-full min-w-[32rem] border-collapse font-ds-sans text-ds-body text-ds-ink">
        <thead>
          <tr className="border-b border-ds-line bg-ds-surface-soft text-left text-ds-meta font-semibold text-ds-muted">
            <th scope="col" className="sticky left-0 z-[1] min-w-[9rem] bg-ds-surface-soft py-2.5 pl-3 pr-4 md:pl-4">
              Model
            </th>
            <th scope="col" className="py-2.5 pr-4">
              Maker
            </th>
            <th scope="col" className="py-2.5 pr-4 whitespace-nowrap">
              Years
            </th>
            <th scope="col" className="py-2.5 pr-3 md:pr-4">
              Engines
            </th>
          </tr>
        </thead>
        <tbody>
          {trucks.map((truck, index) => (
            <tr
              key={truck.id}
              className={dsCn(
                'border-b border-ds-line',
                index % 2 === 1 && 'bg-ds-surface-soft',
              )}
            >
              <th
                scope="row"
                className={dsCn(
                  'sticky left-0 z-[1] min-w-[9rem] py-2.5 pl-3 pr-4 font-medium md:pl-4',
                  index % 2 === 1 ? 'bg-ds-surface-soft' : 'bg-ds-surface',
                )}
              >
                <Link
                  href={truck.href}
                  className={dsCn(
                    'text-ds-ink hover:text-ds-accent hover:underline',
                    dsFocusRing,
                  )}
                >
                  {truck.title}
                </Link>
              </th>
              <td className="py-2.5 pr-4 text-ds-muted">{truck.maker}</td>
              <td className="py-2.5 pr-4 whitespace-nowrap">{truck.years}</td>
              <td className="py-2.5 pr-3 text-ds-muted md:pr-4">{engineSummary(truck)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}