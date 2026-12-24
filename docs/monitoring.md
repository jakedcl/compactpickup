# Error monitoring (Sentry)

Compact Pickup uses [Sentry](https://sentry.io) for **error events only**: crashes in the visitor’s browser, unhandled server failures, and a few **caught** failures where the site still shows a friendly message (scanner “Signal lost”, binder admin 500s, sign-in code delivery). Nothing here pages anyone until you wire alerts in Sentry. Until the DSN env vars are set, `Sentry.init` runs with `enabled: false` and the site behaves exactly as it did before this integration.

## What gets captured (and what does not)

| Captured | Not captured |
| --- | --- |
| Uncaught React errors (route `error.tsx` and root `global-error.tsx`) | Validation errors, wrong codes, missing consent |
| Unhandled server/route errors via Next instrumentation | Rate limits, origin blocks, `stale_model` reload prompts |
| Scanner match/submit **throws** and handled `offline` outcomes | Session Replay, performance traces, feedback widget |
| Binder auth **unexpected** failures when sending or verifying codes | Request bodies, cookies, auth headers, query strings |
| Admin/binder API **500** paths (upload, review, list, sync, etc.) | Photo bytes, embeddings, or fingerprints in event payloads |

Each server-side report is tagged with `area` (for example `scanner`, `scanner-submit`, `binder-auth`, `admin-upload`, `admin`) so issues group by subsystem in interviews or incident review.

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
- **`next.config.ts`** — Wraps the app with `withSentryConfig`. Source map upload runs only when `SENTRY_AUTH_TOKEN` is set; upload failures are logged and **do not** fail the build. Uploaded maps are removed from the deployed output so `.map` files are not served publicly.

## Environment variables

Set these on **Production** (and Preview if you want errors/maps there too):

| Variable | Role |
| --- | --- |
| `NEXT_PUBLIC_SENTRY_DSN` | Public DSN; turns the SDK on in the browser (and is the primary DSN everywhere). |
| `SENTRY_DSN` | Optional duplicate for server-only tooling; not required if the public DSN is set. |
| `SENTRY_ORG` | Organization slug (`dcldev`) for source map upload. |
| `SENTRY_PROJECT` | Project slug (`compactpickup`). |
| `SENTRY_AUTH_TOKEN` | Build-time secret with source-map upload scope. Omit locally and in CI unless you want uploads. |

**Release** is `VERCEL_GIT_COMMIT_SHA` (fallback `GITHUB_SHA`). **Environment** is `VERCEL_ENV` (`production` / `preview` / `development`) unless overridden with `SENTRY_ENVIRONMENT`.

No secrets belong in this doc or in git; copy values from the Sentry project settings and Vercel env UI.

## Privacy choices

- Default PII collection is off; the scrubber also strips emails, bearer tokens, cookies, bodies, query strings, user ids, and field names that look like secrets or scanner data (`embedding`, `photo`, `siglip`, etc.).
- Scanner routes never attach uploaded images or 768-d vectors to events—only error messages and stack traces after scrubbing.
- Sign-in routes keep the same anti-enumeration responses; Sentry only sees unexpected exceptions, not wrong emails or codes.

## Why Replay and tracing are off

- **Session Replay** and the **feedback widget** add client weight and record DOM content; this site already ships large on-device ML assets on `/scan`.
- **Performance tracing** (`tracesSampleRate: 0`) avoids spending quota and bundle space on spans the product does not use yet. `bundleSizeOptimizations` in `next.config.ts` tree-shakes replay and tracing-related SDK paths where possible.

## How to verify

1. Local / CI without Sentry vars: `npm run lint`, `typecheck`, `test:binder`, and `build` should match pre-Sentry behavior.
2. With `NEXT_PUBLIC_SENTRY_DSN` on a preview deploy, trigger a real failure you control (for example temporarily throw in a server path on a branch) and confirm one issue in Sentry with a readable stack—not visitor PII.
3. Production build with `SENTRY_AUTH_TOKEN`: confirm the deploy succeeds even if upload is skipped (token missing in CI), and that `find .next -name '*.map'` is empty or maps are not referenced in shipped JS (Sentry deletes maps after upload by default).

Do **not** add a public `/test-error` route on the live catalog; use preview branches or Sentry’s test button.

## Tradeoffs

| Choice | Benefit | Cost |
| --- | --- | --- |
| Disabled without DSN | Safe local dev, forks, and CI | Must set Vercel envs to see production errors |
| Caught 500 reporting | “Signal lost” becomes debuggable | Slightly more events; mitigated by scanner expected-code filter |
| No tracing/replay | Small client impact, simple story in interviews | No performance waterfalls or session video |
| Source maps only when token present | Builds never blocked on Sentry | Stacks are minified until token is configured |

## Turning alerts on

In Sentry: **Alerts → Issues →** create a rule for new issues in `compactpickup` and email `ADMIN_EMAIL` or your on-call list. That step is intentional so free-tier noise stays opt-in.