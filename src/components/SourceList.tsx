import { formatSourceLabel } from '@/lib/sourceLabel'
import { cleanSources } from '@/lib/truckDisplay'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'

export default function SourceList({ sources }: { sources?: Array<string | null> | null }) {
  const urls = cleanSources(sources)
  if (!urls.length) return null

  return (
    <section className="min-w-0 space-y-3">
      <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">Sources</h2>
      <ul className="min-w-0 divide-y divide-ds-line border-y border-ds-line">
        {urls.map((url, index) => (
          <li key={url} className="min-w-0">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className={dsCn(
                'flex min-h-11 min-w-0 items-center gap-2.5 py-2.5 text-ds-body text-ds-ink hover:text-ds-accent',
                '[overflow-wrap:anywhere] [word-break:break-word]',
                dsFocusRing,
              )}
            >
              <span
                className="flex h-[1.375rem] w-[1.375rem] shrink-0 items-center justify-center rounded-ds-sm bg-ds-surface-soft font-ds-mono text-ds-meta font-semibold text-ds-muted"
                aria-hidden
              >
                {index + 1}
              </span>
              <span className="min-w-0 [overflow-wrap:anywhere] [word-break:break-word]">
                {formatSourceLabel(url)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}