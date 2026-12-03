import { PortableTextComponents } from '@portabletext/react'
import type { ReactNode } from 'react'

export function catalogPortableTextComponents(): PortableTextComponents {
  return {
    types: {
      image: () => null,
    },
    block: {
      h1: ({ children }: { children?: ReactNode }) => (
        <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">{children}</h2>
      ),
      h2: ({ children }: { children?: ReactNode }) => (
        <h2 className="font-ds-sans text-ds-h2 font-semibold tracking-tight text-ds-ink">{children}</h2>
      ),
      h3: ({ children }: { children?: ReactNode }) => (
        <h3 className="font-ds-sans text-ds-body font-semibold text-ds-ink">{children}</h3>
      ),
      normal: ({ children }: { children?: ReactNode }) => (
        <p className="font-ds-sans text-ds-body leading-relaxed text-ds-ink">{children}</p>
      ),
      blockquote: ({ children }: { children?: ReactNode }) => (
        <blockquote className="border-l-2 border-ds-line pl-4 font-ds-sans text-ds-body text-ds-muted">{children}</blockquote>
      ),
    },
    list: {
      bullet: ({ children }: { children?: ReactNode }) => (
        <ul className="list-disc space-y-1 pl-5 font-ds-sans text-ds-body text-ds-ink">{children}</ul>
      ),
      number: ({ children }: { children?: ReactNode }) => (
        <ol className="list-decimal space-y-1 pl-5 font-ds-sans text-ds-body text-ds-ink">{children}</ol>
      ),
    },
    listItem: {
      bullet: ({ children }: { children?: ReactNode }) => <li>{children}</li>,
      number: ({ children }: { children?: ReactNode }) => <li>{children}</li>,
    },
    marks: {
      strong: ({ children }: { children?: ReactNode }) => <strong className="font-semibold">{children}</strong>,
      em: ({ children }: { children?: ReactNode }) => <em>{children}</em>,
      code: ({ children }: { children?: ReactNode }) => (
        <code className="rounded-ds-sm bg-ds-surface-soft px-1 font-ds-mono text-ds-meta">{children}</code>
      ),
    },
  }
}