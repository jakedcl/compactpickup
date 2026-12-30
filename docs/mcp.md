# Compact Pickup MCP server

Public, read-only [Model Context Protocol](https://modelcontextprotocol.io) access to the same Sanity catalog data shown on compactpickup.dcldev.com. No auth, no writes, no scanner/binder/admin surfaces.

## Architecture

```
Browser / MCP client          Next.js (Node)                 Sanity CDN
────────────────────          ──────────────                 ──────────
/mcp playground    ──POST──▶   /api/mcp  ──createMcpHandler──▶  GROQ (cached 1h)
Claude / Cursor    Streamable   │                               
ChatGPT connector  HTTP         ├─ rate limit (in-memory / IP)
                               ├─ tool handlers → src/lib/mcp/catalog-tools.ts
                               └─ unexpected errors → Sentry (area: mcp)
```

- **Transport:** Streamable HTTP at **`/api/mcp`** (`mcp-handler` on `@modelcontextprotocol/server` v2). One route handler serves GET and POST; legacy 2025-era clients use stateless Streamable HTTP on the same URL.
- **Data:** Reuses `getCatalog`, `getTruckBySlug`, `getManufacturerBySlug`, and `getTrucksForManufacturer` from `src/lib/getContent.ts` / `src/lib/getCatalog.ts` — same queries and shaping as Browse, model pages, and maker pages.
- **Caching:** Sanity reads follow existing `unstable_cache` / ISR (`revalidate = 3600` on the API route).
- **Auth:** None. Tools are annotated with `readOnlyHint: true`.

## Tools

| Tool | Purpose |
| --- | --- |
| `search_trucks` | Free-text search plus optional filters (`maker` slug, `yearMin` / `yearMax`, `drive`, `engine`, `decade`). Returns slug, title, maker, years, and canonical catalog URL. |
| `get_truck` | One model by global `slug` (same as Sanity `slug.current`). Full spec rows, engines, generation/years, photo URLs, sources (URL + label as on the model page), and canonical URL. |
| `compare_trucks` | 2–4 slugs; side-by-side spec fact rows plus per-truck source citations. |
| `maker_timeline` | Maker slug; models in production-year order (same sort as the maker page). |
| `list_makers` | All makers on the public shelf (name, slug, featured). |

There is no separate “size class” field in the catalog; compact/mid-size is the scope of the whole dataset.

## Rate limits

Per client IP (Vercel-trusted headers via `clientIp`, IPv6 `/64` buckets via `rateSubject` — same helpers as the scanner):

| Window | Limit | HTTP |
| --- | --- | --- |
| 10 minutes | 80 requests | `429` JSON-RPC error |
| 1 hour | 400 requests | `429` |

Limits apply to the MCP HTTP endpoint only. Expected `429` responses are **not** sent to Sentry.

Override for tests with `MCP_RATE_LIMIT_STORE` injection in `src/lib/mcp/rate-limit.ts`.

## Sentry

- Tag: `area: mcp` on unexpected handler failures.
- Rate limits, JSON-RPC validation, and “truck not found” tool outcomes are normal and are not reported.
- No request bodies or visitor IPs in events (existing scrubbers).

## Connect

Replace the origin with your deployment (production: `https://compactpickup.dcldev.com`; preview: your Vercel preview URL).

**Endpoint:** `https://compactpickup.dcldev.com/api/mcp`

### Cursor (`mcp.json`)

```json
{
  "mcpServers": {
    "compact-pickup": {
      "url": "https://compactpickup.dcldev.com/api/mcp"
    }
  }
}
```

### Claude Desktop (stdio bridge)

```json
{
  "mcpServers": {
    "compact-pickup": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://compactpickup.dcldev.com/api/mcp"]
    }
  }
}
```

### Claude custom connector / ChatGPT / generic Streamable HTTP

Use the remote MCP URL directly in the host’s “custom connector” or MCP HTTP settings:

`https://compactpickup.dcldev.com/api/mcp`

### Local production build

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e NEXT_PUBLIC_SANITY_DATASET=production npm run build && npm run start
```

Then `http://localhost:3000/api/mcp` and the playground at `/mcp`.

## Verify

- `npm run test:binder` — includes `src/lib/mcp/*.test.ts` (tool shapes + rate limit).
- `npm run lint && npm run typecheck && npm run build`
- MCP Inspector or `@modelcontextprotocol/sdk` client: `tools/list` and call each tool against local `start` or a preview deploy.
- `/mcp` — connect copy, playground, mobile 393px layout.

## UI

Public page **`/mcp`**: Shop Tape catalog chrome (kicker tape + nav only; no extra identity budget), connect snippets, and a playground that calls the live `/api/mcp` endpoint from the browser.