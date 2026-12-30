'use client'

import { useCallback, useMemo, useState } from 'react'
import { dsCn } from '@/components/ui/ds-cn'
import { dsFocusRing } from '@/components/ui/ds-focus'
import { Button } from '@/components/ui/ds-index'

const TOOLS = [
  {
    name: 'search_trucks',
    label: 'search_trucks',
    defaults: JSON.stringify({ query: 'toyota', limit: 5 }, null, 2),
  },
  {
    name: 'get_truck',
    label: 'get_truck',
    defaults: JSON.stringify({ slug: 'subaru-brat' }, null, 2),
  },
  {
    name: 'compare_trucks',
    label: 'compare_trucks',
    defaults: JSON.stringify({ slugs: ['subaru-brat', 't100'] }, null, 2),
  },
  {
    name: 'maker_timeline',
    label: 'maker_timeline',
    defaults: JSON.stringify({ maker: 'toyota' }, null, 2),
  },
  {
    name: 'list_makers',
    label: 'list_makers',
    defaults: '{}',
  },
] as const

type ToolName = (typeof TOOLS)[number]['name']

let rpcId = 0

async function mcpCall(endpoint: string, method: string, params?: unknown): Promise<unknown> {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
  }
  const post = (body: unknown) =>
    fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) }).then(async (res) => {
      const text = await res.text()
      if (!res.ok && res.status !== 202) {
        try {
          return { httpStatus: res.status, body: JSON.parse(text) }
        } catch {
          return { httpStatus: res.status, body: text }
        }
      }
      if (!text.trim()) return null
      try {
        return JSON.parse(text)
      } catch {
        const dataLine = text
          .split('\n')
          .map((line) => line.trim())
          .find((line) => line.startsWith('data:'))
        if (dataLine) {
          return JSON.parse(dataLine.slice(5).trim())
        }
        return { raw: text }
      }
    })

  const initId = ++rpcId
  await post({
    jsonrpc: '2.0',
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'compactpickup-playground', version: '1.0.0' },
    },
    id: initId,
  })

  await post({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} })

  const callId = ++rpcId
  return post({
    jsonrpc: '2.0',
    method,
    params,
    id: callId,
  })
}

export default function McpPlayground({ endpoint }: { endpoint: string }) {
  const [tool, setTool] = useState<ToolName>('search_trucks')
  const [argsText, setArgsText] = useState(TOOLS[0].defaults)
  const [formatted, setFormatted] = useState<string | null>(null)
  const [raw, setRaw] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onToolChange = useCallback((name: ToolName) => {
    setTool(name)
    const row = TOOLS.find((t) => t.name === name)
    setArgsText(row?.defaults ?? '{}')
    setFormatted(null)
    setRaw(null)
    setError(null)
  }, [])

  const run = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      let args: Record<string, unknown> = {}
      if (argsText.trim()) {
        const parsed = JSON.parse(argsText) as unknown
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          args = parsed as Record<string, unknown>
        } else {
          throw new Error('Arguments must be a JSON object.')
        }
      }
      const response = await mcpCall(endpoint, 'tools/call', {
        name: tool,
        arguments: args,
      })
      setRaw(JSON.stringify(response, null, 2))
      const result = response as { result?: { content?: Array<{ type: string; text?: string }> } }
      const text = result.result?.content?.find((block) => block.type === 'text')?.text
      if (text) {
        try {
          setFormatted(JSON.stringify(JSON.parse(text), null, 2))
        } catch {
          setFormatted(text)
        }
      } else {
        setFormatted(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setFormatted(null)
      setRaw(null)
    } finally {
      setBusy(false)
    }
  }, [argsText, endpoint, tool])

  const endpointLabel = useMemo(() => endpoint, [endpoint])

  return (
    <section className="space-y-4 rounded-ds-md border border-ds-line bg-ds-surface p-4 shadow-ds-card md:p-6">
      <div>
        <h2 className="text-ds-h2 font-semibold tracking-tight text-ds-ink">Playground</h2>
        <p className="mt-1 text-ds-body text-ds-muted">
          Runs a real JSON-RPC <code className="font-ds-mono text-ds-meta">tools/call</code> against{' '}
          <code className="font-ds-mono text-ds-meta break-all">{endpointLabel}</code>.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="mcp-tool" className="text-ds-meta font-medium text-ds-ink">
            Tool
          </label>
          <select
            id="mcp-tool"
            value={tool}
            onChange={(event) => onToolChange(event.target.value as ToolName)}
            className={dsCn(
              'min-h-11 w-full rounded-ds-md border border-ds-line bg-ds-surface px-3 text-ds-body text-ds-ink',
              dsFocusRing,
            )}
          >
            {TOOLS.map((row) => (
              <option key={row.name} value={row.name}>
                {row.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <Button type="button" onClick={run} disabled={busy} className="w-full md:w-auto">
            {busy ? 'Running…' : 'Run tool'}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="mcp-args" className="text-ds-meta font-medium text-ds-ink">
          Arguments (JSON)
        </label>
        <textarea
          id="mcp-args"
          value={argsText}
          onChange={(event) => setArgsText(event.target.value)}
          rows={8}
          spellCheck={false}
          className={dsCn(
            'w-full rounded-ds-md border border-ds-line bg-ds-surface-soft p-3 font-ds-mono text-ds-meta text-ds-ink',
            dsFocusRing,
          )}
        />
      </div>

      {error ? (
        <p className="rounded-ds-md border border-ds-danger/30 bg-ds-danger-soft px-3 py-2 text-ds-body text-ds-danger">
          {error}
        </p>
      ) : null}

      {formatted ? (
        <div className="space-y-2">
          <p className="text-ds-meta font-medium uppercase tracking-wide text-ds-muted">Formatted result</p>
          <pre className="max-h-[420px] overflow-auto rounded-ds-md border border-ds-line bg-ds-surface-soft p-3 font-ds-mono text-ds-meta text-ds-ink">
            {formatted}
          </pre>
        </div>
      ) : null}

      {raw ? (
        <div className="space-y-2">
          <p className="text-ds-meta font-medium uppercase tracking-wide text-ds-muted">Raw JSON-RPC</p>
          <pre className="max-h-[320px] overflow-auto rounded-ds-md border border-ds-line bg-ds-surface-soft p-3 font-ds-mono text-ds-meta text-ds-ink">
            {raw}
          </pre>
        </div>
      ) : null}
    </section>
  )
}