import type { PortableTextBlock } from '@portabletext/react'
import type { TruckSpecData } from '@/lib/truckDisplay'

export interface TruckModel extends TruckSpecData {
  _id: string
  title: string
  slug: { current: string }
  yearRange?: string
  content?: PortableTextBlock[]
  model3d?: { asset: { _ref: string } }
  manufacturer: {
    name: string
    slug: { current: string }
  }
}