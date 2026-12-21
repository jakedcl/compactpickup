import { displayModelTitle } from '@/lib/makes'
import { cleanText } from '@/lib/truckDisplay'
import type { TruckModel } from '@/lib/truckModel'

type Props = {
  truck: TruckModel
  manufacturerSlug: string
  modelSlug: string
  siteUrl?: string
}

export default function TruckJsonLd({ truck, manufacturerSlug, modelSlug, siteUrl = 'https://compactpickup.dcldev.com' }: Props) {
  const name = displayModelTitle(truck.manufacturer?.name, truck.title)
  const description = cleanText(truck.summary)
  const path = `/${manufacturerSlug}/${modelSlug}`

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Browse', item: `${siteUrl}/browse` },
      {
        '@type': 'ListItem',
        position: 2,
        name: truck.manufacturer.name,
        item: `${siteUrl}/${manufacturerSlug}`,
      },
      { '@type': 'ListItem', position: 3, name, item: `${siteUrl}${path}` },
    ],
  }

  const vehicle: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Vehicle',
    name,
    url: `${siteUrl}${path}`,
    manufacturer: {
      '@type': 'Organization',
      name: truck.manufacturer.name,
    },
    model: truck.title,
  }
  if (description) vehicle.description = description
  const years = cleanText(truck.yearRange)
  if (years) vehicle.modelDate = years
  if (typeof truck.productionStart === 'number') {
    vehicle.vehicleModelDate = String(truck.productionStart)
  }
  const drives = truck.drivetrains?.filter(Boolean)
  if (drives?.length) vehicle.driveWheelConfiguration = drives.join(', ')

  const payload = [breadcrumb, vehicle]

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  )
}