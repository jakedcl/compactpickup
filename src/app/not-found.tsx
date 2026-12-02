import type { Metadata } from 'next'
import TapeBlank from '@/components/TapeBlank'

export const metadata: Metadata = {
  title: 'Page not found · Compact Pickup',
  description: 'That page is not in the catalog.',
}

export default function NotFound() {
  return <TapeBlank />
}