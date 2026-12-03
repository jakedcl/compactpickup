# Lighthouse baseline (pre-redesign)

Recorded during **Phase 0** safety-net work on branch `redesign`. These numbers are the bar for later phases: the redesign should not regress performance.

## How this was measured

- **Build:** `npm run build` with `NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e` and `NEXT_PUBLIC_SANITY_DATASET=production` (production Sanity read, no token).
- **Server:** `npm run start -- --port 3458` (local production server, not `next dev`).
- **Tool:** Lighthouse 12.8.2, **mobile** form factor, **performance** category only, headless Chrome at `/usr/bin/google-chrome`.
- **Date:** 2 Dec 2026 (UTC), cloud agent VM on branch `redesign`.

## Scores

| Page | Performance | LCP | CLS | TBT | Transferred weight |
|------|-------------|-----|-----|-----|--------------------|
| `/` | **80** | 4.6 s | 0 | 110 ms | 1,099 KiB |
| `/browse` | **84** | 4.2 s | 0.068 | 70 ms | 1,291 KiB |
| `/subaru/subaru-brat` | **95** | 2.9 s | 0 | 40 ms | 928 KiB |

## Notes

- Home and browse carry the most client JS and catalog payload; truck detail is lighter and scores higher today.
- Sanity CDN images and hourly ISR match production behavior; live CMS edits can shift LCP slightly without a code change.
- Re-run the same Lighthouse command after major UI changes and compare against this table.
- Post-redesign numbers (phase 7 cleanup) are in [LIGHTHOUSE-POST.md](./LIGHTHOUSE-POST.md).