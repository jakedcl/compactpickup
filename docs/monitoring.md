# Error monitoring (Sentry)

Compact Pickup uses [Sentry](https://sentry.io) for **error events only**: crashes in the visitor’s browser, unhandled server failures, and a few **caught** failures where the site still shows a friendly message (scanner “Signal lost”, binder admin 500s, sign-in code delivery). **New issues in the `compactpickup` project already email Jake** via a Sentry issue alert—no extra setup required for that notification path. Until the DSN env vars are set, `Sentry.init` runs with `enabled: false` and the site behaves exactly as it did before this integration.

## What gets captured (and what does not)

| Captured | Not captured |
| --- | --- |
| Uncaught React errors (route `error.tsx` and root `global-error.tsx`) | Validation errors, wrong codes, missing consent |
| Unhandled server/route errors via Next instrumentation | Rate limits (scanner and catalog MCP), origin blocks, `stale_model` reload prompts |
| Scanner match/submit **throws** and handled `offline` outcomes | Session Replay, performance traces, feedback widget |
| Binder auth **unexpected** failures when sending or verifying codes | Request bodies, cookies, auth headers, query strings |
| Admin/binder API **500** paths (upload, review, list, sync, etc.) | Photo bytes, embeddings, or fingerprints in event payloads |

Each server-side report is tagged with `area` (for example `scanner`, `scanner-submit`, `binder-auth`, `admin-upload`, `admin`, `mcp`) so issues group by subsystem in interviews or incident review.

## Architecture

```
Browser                    Node server                 Edge (App Router)
────────                   ───────────                 ─────────────────
instrumentation-client.ts  sentry.server.config.ts     sentry.edge.config.ts
       │                          ▲                          ▲
       └──────── sentry-options.ts (shared scrub + init) ────┘
                    ▲
            instrumentation.ts (register + onRequestError)
                    │
            sentry-report.ts (caught 500s: scanner, auth, admin)
                    │
            next.config.ts → withSentryConfig (source maps when token present)
```

- **`src/lib/sentry-options.ts`** — DSN detection, `sendDefaultPii: false`, `tracesSampleRate: 0`, `sendClientReports: false`, strict `dataCollection` (no cookies/headers/bodies/query), and `beforeSend` scrubbing (emails, tokens, embeddings, etc.).
- **`src/lib/sentry-report.ts`** — Server-only helpers for caught failures; `shouldReportScannerErrorCode` encodes which scanner JSON `error` codes are normal visitor outcomes.
- **`src/instrumentation.ts` / `instrumentation-client.ts`** — Next.js 16 hooks that load the SDK on each runtime.
- **`next.config.ts`** — Maps `VERCEL_ENV` and `VERCEL_GIT_COMMIT_SHA` into `NEXT_PUBLIC_SENTRY_ENVIRONMENT` and `NEXT_PUBLIC_SENTRY_RELEASE` at build time so **browser** events show preview vs production and the deploy commit (not `NODE_ENV` alone). Wraps the app with `withSentryConfig`. Source map upload runs only when `SENTRY_AUTH_TOKEN` is set; upload failures are logged and **do not** fail the build. Uploaded maps are removed from the deployed output so `.map` files are not served publicly.

**Source maps today:** `SENTRY_AUTH_TOKEN` is **not** set on Vercel yet, so builds do not upload maps to Sentry. Stack traces in the UI still point at minified/bundled file names until that token is added and a deploy runs with upload enabled.

## Environment variables

Set these on **Production** (and Preview if you want errors/maps there too):

| Variable | Role |
| --- | --- |
| `NEXT_PUBLIC_SENTRY_DSN` | Public DSN; turns the SDK on in the browser (and is the primary DSN everywhere). |
| `SENTRY_DSN` | Optional duplicate for server-only tooling; not required if the public DSN is set. |
| `SENTRY_ORG` | Organization slug (`dcldev`) for source map upload. |
| `SENTRY_PROJECT` | Project slug (`compactpickup`). |
| `SENTRY_AUTH_TOKEN` | Build-time secret with source-map upload scope. **Not on Vercel yet** — add when you want readable stacks. |

**Release** on the server is `VERCEL_GIT_COMMIT_SHA` (fallback `GITHUB_SHA`); in the browser it is `NEXT_PUBLIC_SENTRY_RELEASE`, filled from `VERCEL_GIT_COMMIT_SHA` via `next.config` `env` at build time. **Environment** on the server is `VERCEL_ENV`; in the browser it is `NEXT_PUBLIC_SENTRY_ENVIRONMENT`, filled from `VERCEL_ENV` the same way. Optional overrides: `SENTRY_RELEASE` / `SENTRY_ENVIRONMENT`.

No secrets belong in this doc or in git; copy values from the Sentry project settings and Vercel env UI.

## Privacy choices

- Default PII collection is off; the scrubber also strips emails, bearer tokens, cookies, bodies, query strings (removed entirely, not just redacted), user ids, and field names that look like secrets or scanner data (`embedding`, `photo`, `siglip`, etc.).
- Scanner routes never attach uploaded images or 768-d vectors to events—only error messages and stack traces after scrubbing.
- Sign-in routes keep the same anti-enumeration responses; Sentry only sees unexpected exceptions, not wrong emails or codes.

## Why Replay and tracing are off

- **Session Replay** and the **feedback widget** add client weight and record DOM content; this site already ships large on-device ML assets on `/scan`.
- **Performance tracing** (`tracesSampleRate: 0`) avoids spending quota and bundle space on spans the product does not use yet. `bundleSizeOptimizations` in `next.config.ts` tree-shakes replay and tracing-related SDK paths where possible.

## How to verify

1. Local / CI without Sentry vars: `npm run lint`, `typecheck`, `test:binder`, and `build` should match pre-Sentry behavior.
2. With `NEXT_PUBLIC_SENTRY_DSN` on a preview deploy, trigger a controlled failure and confirm the event shows **environment `preview`** (not `production` from `NODE_ENV`), **release** equal to the deploy commit SHA, and no visitor PII.
3. After adding `SENTRY_AUTH_TOKEN` on Vercel: confirm the deploy succeeds, stacks de-minify in Sentry, and `find .next/static -name '*.map'` stays empty in the shipped static output.

Do **not** add a public `/test-error` route on the live catalog; use preview branches or Sentry’s test button.

## Tradeoffs

| Choice | Benefit | Cost |
| --- | --- | --- |
| Disabled without DSN | Safe local dev, forks, and CI | Must set Vercel envs to see production errors |
| Caught 500 reporting | “Signal lost” becomes debuggable | Slightly more events; mitigated by scanner expected-code filter |
| No tracing/replay | Small client impact, simple story in interviews | No performance waterfalls or session video |
| Source maps only when token present | Builds never blocked on Sentry | Stacks stay bundled/minified until `SENTRY_AUTH_TOKEN` is on Vercel |

## Alerts

A Sentry **issue alert** for new issues in `compactpickup` is already configured and emails Jake when a new error group appears. Adjust thresholds or add Slack in Sentry if you want more channels later.