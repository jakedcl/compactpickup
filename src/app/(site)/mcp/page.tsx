import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { CatalogPageHeader, CatalogPageShell } from '@/components/catalog/CatalogPageShell'
import McpPlayground from '@/components/mcp/McpPlayground'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import { buildShareMetadata, SITE_ORIGIN } from '@/lib/metadata'

export const revalidate = 3600

export const metadata: Metadata = buildShareMetadata({
  title: 'Catalog MCP · Compact Pickup',
  description:
    'Connect Claude, Cursor, or ChatGPT to read-only Compact Pickup catalog tools over Streamable HTTP.',
  path: '/mcp',
})

function connectorSnippet(endpoint: string): {
  cursor: string
  claudeRemote: string
  url: string
} {
  const cursor = JSON.stringify(
    {
      mcpServers: {
        'compact-pickup': { url: endpoint },
      },
    },
    null,
    2,
  )
  const claudeRemote = JSON.stringify(
    {
      mcpServers: {
        'compact-pickup': {
          command: 'npx',
          args: ['-y', 'mcp-remote', endpoint],
        },
      },
    },
    null,
    2,
  )
  return { cursor, claudeRemote, url: endpoint }
}

export default async function McpPage() {
  const headerList = await headers()
  const host = headerList.get('x-forwarded-host') ?? headerList.get('host')
  const proto = headerList.get('x-forwarded-proto') ?? 'https'
  const origin = host ? `${proto}://${host}` : SITE_ORIGIN
  const endpoint = `${origin}/api/mcp`
  const snippets = connectorSnippet(endpoint)

  return (
    <CatalogPageShell narrow>
      <CatalogPageHeader
        kicker="Tools"
        title="Catalog MCP"
        lede="A read-only Model Context Protocol server over the same Sanity data as Browse and every model page. Ask an assistant to search trucks, pull cited specs, compare models, or list a maker’s lineup."
      />

      <div className="space-y-10">
        <section className="space-y-3 text-ds-body leading-relaxed text-ds-ink">
          <h2 className="text-ds-h2 font-semibold tracking-tight">What you can ask</h2>
          <ul className="list-disc space-y-2 pl-5 text-ds-muted">
            <li>
              <span className="text-ds-ink">search_trucks</span> — text plus filters (maker, years, drivetrain,
              engine, decade)
            </li>
            <li>
              <span className="text-ds-ink">get_truck</span> — engines, spec facts, photos, and numbered sources
            </li>
            <li>
              <span className="text-ds-ink">compare_trucks</span> — two to four models side by side
            </li>
            <li>
              <span className="text-ds-ink">maker_timeline</span> — models for one make in year order
            </li>
            <li>
              <span className="text-ds-ink">list_makers</span> — manufacturers on the public shelf
            </li>
          </ul>
          <p className="text-ds-muted">
            Details and limits:{' '}
            <a
              href="https://github.com/jakedcl/compactpickup/blob/main/docs/mcp.md"
              className={dsCn('text-ds-accent underline-offset-2 hover:underline', dsFocusRing, 'rounded-ds-sm')}
            >
              docs/mcp.md
            </a>
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-ds-h2 font-semibold tracking-tight text-ds-ink">Connect</h2>
          <p className="text-ds-body text-ds-muted">
            Streamable HTTP endpoint (no API key):{' '}
            <code className="font-ds-mono text-ds-meta break-all text-ds-ink">{endpoint}</code>
          </p>

          <ConnectBlock title="Cursor — mcp.json" code={snippets.cursor} />
          <ConnectBlock
            title="Claude Desktop — mcp-remote"
            code={snippets.claudeRemote}
            hint="Custom connectors in Claude.ai and ChatGPT accept the same HTTPS URL directly."
          />
          <p className="text-ds-body text-ds-muted">
            Remote URL for Claude custom connector / ChatGPT / generic Streamable HTTP clients:{' '}
            <code className="font-ds-mono text-ds-meta break-all text-ds-ink">{snippets.url}</code>
          </p>
        </section>

        <McpPlayground endpoint="/api/mcp" />
      </div>
    </CatalogPageShell>
  )
}

function ConnectBlock({ title, code, hint }: { title: string; code: string; hint?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-ds-meta font-medium uppercase tracking-wide text-ds-muted">{title}</p>
      {hint ? <p className="text-ds-body text-ds-muted">{hint}</p> : null}
      <pre
        className={dsCn(
          'overflow-x-auto rounded-ds-md border border-ds-line bg-ds-surface-soft p-3 font-ds-mono text-ds-meta text-ds-ink',
          '[overflow-wrap:anywhere]',
        )}
      >
        {code}
      </pre>
    </div>
  )
}