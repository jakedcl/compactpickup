import { createMcpHandler } from 'mcp-handler'
import { clientIp } from '@/lib/binder/http'
import { checkMcpRateLimit } from '@/lib/mcp/rate-limit'
import { registerCompactPickupMcpTools } from '@/lib/mcp/server'
import { captureServerException } from '@/lib/sentry-report'

export const dynamic = 'force-dynamic'

const mcpCore = createMcpHandler(
  (server) => {
    registerCompactPickupMcpTools(server)
  },
  {
    serverInfo: { name: 'compact-pickup-catalog', version: '1.0.0' },
    instructions:
      'Read-only access to the Compact Pickup U.S. compact and mid-size truck catalog. Use search_trucks to find models, get_truck for full specs and sources, compare_trucks for side-by-side facts, maker_timeline for a make’s model lineup.',
    telemetry: false,
  },
)

function rateLimitResponse(message: string): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: '2.0',
      error: { code: -32000, message },
      id: null,
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    },
  )
}

async function handleMcp(request: Request): Promise<Response> {
  const limited = checkMcpRateLimit(clientIp(request))
  if (!limited.ok) {
    return rateLimitResponse(limited.message)
  }
  try {
    return await mcpCore(request)
  } catch (error) {
    captureServerException(error, { area: 'mcp', operation: 'request' })
    throw error
  }
}

export { handleMcp as GET, handleMcp as POST }