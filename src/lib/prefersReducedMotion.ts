/** Client-only helper for slideshow and game motion (respects OS reduced-motion). */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}