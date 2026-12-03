# AGENTS.md — compactpickup

Catalog of compact and mid-size pickup trucks sold in the U.S., with a Marketplace design system (Geist, light catalog UI) and the Shop Tape identity: yellow masking tape (the only yellow), blue `#0033CC` stickers and one stamp. Started as a CSC436 React class project. Live at compactpickup.com.

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.
- Sanity CMS: public read without a token. Set `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` for the app; `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` for Studio/CLI (usually the same values). Client and queries are in `src/lib/sanity.ts`.
- Studio config and schemas live in `sanity/`; the editor is embedded at `/studio` via `next-sanity`.
- Scanner (`/scan`) + binder (`/binder`): Neon Postgres with pgvector (`pg` + `db/migrations`), private Cloudflare R2, Resend one-time codes, and transformers.js models in the browser (D-FINE crop + SigLIP2 fingerprint). Catalog pages do not read Neon or R2. **Read [docs/scanner.md](docs/scanner.md) before touching the scanner, binder fingerprints or `src/lib/clip/`.**
- No crons or webhooks. Sanity pages use hourly ISR (`revalidate = 3600`).
- Vercel (`vercel.json` is just the Next.js framework preset).

## Layout
- `src/app/` home (search hero, featured slideshow, maker grid), `[manufacturer]/`, `[manufacturer]/[model]/`, `timeline/`, `browse/`, `game/`, `scan/`, `api/catalog/`, `api/scan/` (+ `scan/submit`).
- `src/app/binder/` private review dashboard (sign-in, approve, upload, coverage). Not in the public nav. `/admin` still redirects to `/studio`.
- `src/app/api/auth/` one-time code. `src/app/api/admin/` review routes for the signed-in admin.
- `src/components/` UI, home slideshow, game, scanner chrome, `ui/` (design-system primitives; import from `@/components/ui/ds-index` on catalog routes). `src/styles/tokens.css` (Marketplace tokens, Tailwind `@theme`, `ds-*` names). Global base styles in `src/app/globals.css` (tokens + light defaults only). Hidden `/styleguide` (noindex) shows every primitive. `src/lib/`. `src/lib/binder/` db, R2, WebP, session. `src/lib/clip/` shared browser crop + fingerprint (`browser.ts`, `pipeline.ts` = EMBED_PIPELINE and crop constants). `src/lib/binder/scan.ts` matching, thresholds, rate limits. `src/lib/scan/probe.ts` optional probe scorer.
- `sanity/schemaTypes/` manufacturer, truckModel, truckSpecFields.
- `db/migrations/` (001–007), `data/truck-faces.json`, `scripts/` (migrate, import:sanity, import:folder, import:ai-reviews, seed:faces, fix:makes; `scanner-eval/` for the accuracy eval).
- `docs/scanner.md` (scanner architecture, data, costs, eval, how to change the model), `docs/home.webp` and `docs/scan.webp` (README screenshots).

## Commands
- `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`, `npm run test:binder` (binder + `src/lib/clip` tests), `npm run test:review-fit` (Playwright; starts the app with `REVIEW_FIT=1`), `npm run test:public` (production build + Playwright smoke/screenshots for public routes).
- `npm run studio:dev` and `studio:build` (both use `--dir ./sanity`). `npm run typegen` refreshes `sanity/schema.json` and `src/sanity.types.ts`. Production Studio is `/studio` on the site.
- Binder writes are dry-run unless `BINDER_CONFIRM=1`. Use `DATABASE_URL_UNPOOLED` for `npm run db:migrate`, `npm run import:sanity`, `npm run import:folder -- ./folder`, `npm run import:ai-reviews -- ./results.json`, and `npm run seed:faces`. `npm run fix:makes` writes to Sanity only with `BINDER_CONFIRM=1` and `SANITY_API_TOKEN`. The app uses pooled `DATABASE_URL`. Env names are in `.env.example`. Sanity project/dataset vars are required for build and typecheck; other clients stay lazy so binder/scanner checks still pass when Neon and R2 are unset.

## Gotchas
- Git commits should not include `Co-authored-by` or other AI tool attribution trailers.
- Run Studio through the root `studio:*` scripts (`--dir ./sanity`).
- Public env vars (`NEXT_PUBLIC_*`, and `SANITY_STUDIO_*` used by the embedded Studio) must be referenced literally as `process.env.VAR_NAME` so Next.js and the Studio Vite build can inline them into the browser bundle. Dynamic access like `process.env[name]` is stripped on the client.
- Sanity images must stay under `cdn.sanity.io/images/**` (`next.config.ts` remotePatterns), with custom `deviceSizes` and `imageSizes`.
- **Shop Tape:** `src/styles/shop-tape.css`; `TapeTag`, `TapePins`, `DataSticker`, `Stamp` in `src/components/ui/` (`data-identity` attribute); all labels come from `src/lib/shopTape.ts` (only a data-derived `Turbo` sticker). A per-screen identity budget is enforced in `tests/public-routes.spec.ts`. Rules, budget table, how to switch back: `docs/internal/shop-tape/README.md`. Showcase at `/styleguide/shop-tape`.
- **Design system:** colors, type, radius, shadow, motion, and z-index live in `src/styles/tokens.css` (`ds-*` / `--color-ds-*`). UI must use primitives in `src/components/ui/` and Tailwind utilities from those tokens — ESLint bans raw hex literals in `src/components/**/*.{ts,tsx}`.
- Binder photos: one ~1600px WebP in private R2, plus a 480px thumb. sha256 of the bytes handed to the importer, for dedupe. status `pending` until the owner approves at `/binder`. Photo rule: if it looks like that truck from the outside, it counts. Visitor scanner submissions also land as `pending` (source `visitor`), and only when the visitor says yes on the consent popup.
- Scanner fingerprints: 768-d taught SigLIP2-base q4 (same-origin under `public/models/siglip2-base-ft20261112`, not Hugging Face) on a D-FINE vehicle crop (score ≥ 0.2, 15% pad, full-photo fallback). Always computed in the browser by `src/lib/clip/browser.ts` (`embedImage`, or `preparePhotoCrop` + `embedPrepared` on /scan; identical output). The visitor sees the crop before pressing Scan; progress bars are "Cropping the truck…" and "Scanning the truck…". Stored in `photos.embedding_siglip` on approve and cleared on reject. Matching uses `approved` rows with `embedding_siglip` not null: 40 nearest by cosine, mean of the best 3 per truck, match at ≥ 0.80 with a ≥ 0.02 margin. The API returns the top 3 trucks; the results popup shows 1–3 adaptive guesses from raw score gaps (see `visibleScanMatches` in `scan-types.ts`). Optional probe weights load from `src/lib/scan/probe.json` when present. `truck_faces` labels never affect matching. Add faces in `data/truck-faces.json`.
- **Changing the model, dtype, crop or sizing makes every stored fingerprint stale.** Bump `EMBED_PIPELINE` in `src/lib/clip/pipeline.ts` (`/api/scan` rejects other ids with `stale_model`), re-fingerprint all approved photos, and re-run the eval. See docs/scanner.md. Never ship SigLIP2 as q8 (broken in the browser).
- The legacy `photos.embedding` (512-d CLIP) column was dropped in migration 007. Rejected photos were cleaned out on Nov 11, 2026 (rows and R2 files), after moving the good wrong-truck ones.
- Sign-in allows only `ADMIN_EMAIL` (see `.env.example`). Codes are hashed, emailed with Resend, and the session is an httpOnly SameSite=Lax cookie signed with `AUTH_SECRET`. No shared password. Code sends are capped per day. Lockout counts failures against codes that were actually issued.
- The old `compactpickup-2` and `compactpickup-2-api` class repos were deleted from GitHub. This repo is the live one.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->