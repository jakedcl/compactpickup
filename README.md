# Compact Pickup

A catalog of compact and mid-size pickup trucks sold in the U.S. It started as a React class project and grew into a full Next.js app with a CMS. The public UI uses a Marketplace design system: tokens in `src/styles/tokens.css`, UI primitives in `src/components/ui/` (import via `@/components/ui/ds-index`), Geist typography, and a light catalog layout, with a small Shop Tape identity on top (yellow masking tape, blue die-cut stickers and a stamp; see [docs/internal/shop-tape/README.md](docs/internal/shop-tape/README.md)). Preview every primitive at `/styleguide` (noindex, not in the sitemap).

Live at [compactpickup.dcldev.com](https://compactpickup.dcldev.com).

<p>
  <img src="docs/home.webp" alt="Compact Pickup home page on a phone: search, Scan a truck button and the truck slideshow" width="300">
  <img src="docs/scan.webp" alt="Scanner result on a phone: a photo matched to the Mitsubishi Raider" width="300">
</p>

## How the scanner works

1. **Crop in the browser** — a D-FINE nano detector finds the vehicle in the photo (with padding and a full-frame fallback).
2. **Fingerprint in the browser** — a fine-tuned SigLIP2 image model turns the crop into a 768-number vector (same pipeline as the binder; nothing is sent to a third-party API).
3. **Match on the server** — Neon Postgres with pgvector finds the nearest approved reference photos and rolls them up per truck.

Deep detail, accuracy, and how to change the model: **[docs/scanner.md](docs/scanner.md)**.

## What it does

- The **home page** is search-first: a hero **search** field (suggestions plus **Search** to `/browse`), a featured **truck slideshow**, decade and maker entry points, **Scan a truck**, and **Make it a game**.
- `/[manufacturer]` lists a maker's trucks and `/[manufacturer]/[model]` shows a single model.
- `/timeline` walks through the models by year.
- `/browse` lets you search and filter trucks by year, drivetrain, engine and market.
- `/game` is "Name that truck": ten stills, four choices each.
- `/scan` runs the scanner flow above on a visitor photo and returns the closest catalog matches.
- Manufacturers and truck models are stored in Sanity. The studio is embedded at `/studio` (config in `sanity/`, schemas `manufacturer`, `truckModel`, `truckSpecFields`). Pages revalidate hourly, so a Studio edit shows up on the site within an hour. There are no webhooks or crons.

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Sanity, deployed on Vercel. The scanner and binder add Neon Postgres with pgvector, private Cloudflare R2, Resend, and transformers.js (D-FINE + SigLIP2 in the browser).

## Running it locally

```sh
npm ci
cp .env.example .env.local
```

Set these four Sanity variables in `.env.local` (same values as in `.env.example` comments):

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `SANITY_STUDIO_PROJECT_ID`
- `SANITY_STUDIO_DATASET`

Then:

```sh
npm run dev
```

Open http://localhost:3000. A production build also needs those four variables (`npm run build`).

The scanner and the binder (the private photo library at `/binder`, not linked in the nav) need the variables in `.env.example`:

| Variable | Used for |
|---|---|
| `DATABASE_URL` / `DATABASE_URL_UNPOOLED` | Neon: pooled for the app, direct for migrations and imports |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Private photo storage |
| `RESEND_API_KEY`, `AUTH_EMAIL_FROM` | Sign-in code emails |
| `ADMIN_EMAIL` | The only address that can sign in |
| `AUTH_SECRET` | Signs the session cookie and hashes visitor IPs for rate limits |
| `BINDER_CONFIRM=1` | Lets a migration, import or script actually write (otherwise dry run) |
| `SCAN_MATCH_MIN_SIMILARITY`, `SCAN_MATCH_MIN_MARGIN`, `SCAN_PROBE_*` | Optional scanner tuning (defaults in `src/lib/binder/scan.ts`) |
| `SANITY_API_TOKEN` | Only for `npm run fix:makes` writes |
| `REVIEW_FIT=1` | Only for the Playwright layout test |

`/admin` redirects to `/studio`. Sign-in allows only `ADMIN_EMAIL` via a one-time email code. The signed-in page is the review dashboard:
- pending, approved and rejected photos, with bulk approve or reject
- upload, a coverage list, and a Sanity import
- offline AI review notes, and **Finish missing fingerprints**

Approving a photo builds its scanner fingerprint in your browser. Only approved photos are used by the scanner. The photo rule is: if it looks like that truck from the outside, it counts. Visitors' "teach the scanner" photos arrive as pending, and only when they say yes on the consent popup. Rejected photos stay in the Rejected library so they can be undone; they are not used for matching. (A one-time cleanup on November 11, 2026 deleted 119 old rejected photos; 0 remain as of that date.) A folder import takes each truck from the Sanity slug and ignores a truck id written in the manifest. Details are in [docs/scanner.md](docs/scanner.md#the-binder-how-reference-photos-get-in).

Migrations, imports and scripts stay a dry run until `BINDER_CONFIRM=1`. Migrations and imports use the direct Neon URL:

```sh
npm run db:migrate                          # BINDER_CONFIRM=1 to apply db/migrations/*.sql
npm run import:sanity                       # copy Sanity truck images into the binder as pending
npm run import:folder -- ./path/to/folder   # import a folder of photos (manifest picks the truck slug)
npm run import:ai-reviews -- ./results.json # attach offline AI review notes to photos
npm run seed:faces                          # optional face labels from data/truck-faces.json
npm run fix:makes                           # fix truck makes in Sanity (needs SANITY_API_TOKEN to write)
```

To work on content locally, use the site at `/studio` (`npm run dev`) or run `npm run studio:dev` for a standalone dev server.

Checks: `npm run typecheck`, `npm run lint`, `npm run test:binder` (binder, scanner and crop unit tests), `npm run test:public` (production build + Playwright smoke and screenshots for public routes), `npm run test:review-fit` (Playwright layout test of the review screen), and `npm run build`. To re-run the scanner accuracy eval, see `scripts/scanner-eval/` and [docs/scanner.md](docs/scanner.md#re-running-the-eval).

## Layout

```
src/app/(site)/       pages (home, [manufacturer], timeline, browse, game, scan)
src/app/binder/       review dashboard (sign-in, approve, upload, coverage, fingerprints)
src/app/api/          catalog API, scan + scan/submit, auth, admin review routes
src/components/       UI, slideshow, game, scanner chrome
src/lib/sanity.ts     Sanity client and queries
src/lib/binder/       database, R2, image compress, session, scan matching + rate limits
src/lib/clip/         shared browser crop + fingerprint (D-FINE + SigLIP2), pipeline id
src/lib/scan/         optional probe scorer (probe.json)
db/migrations/        binder SQL
data/truck-faces.json optional face labels
scripts/              migrate, imports, seed, fix-makes; scanner-eval/ (accuracy eval)
sanity/               studio and schemas
docs/                 scanner.md (how the scanner works), home and scan screenshots
```
