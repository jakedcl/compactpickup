/** Primary nav active state. `hashSegment` must be null during SSR and the first client paint (see `useHashSegment`). */
export function isPrimaryNavActive(pathname: string, hashSegment: string | null, href: string): boolean {
  if (href === '/#makers') return pathname === '/' && hashSegment === 'makers'
  if (href === '/browse') return pathname === '/browse'
  if (href === '/timeline') return pathname === '/timeline'
  if (href === '/game') return pathname === '/game'
  if (href === '/scan') return pathname.startsWith('/scan')
  return pathname === href
}