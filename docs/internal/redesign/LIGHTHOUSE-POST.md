# Lighthouse after redesign (phase 7)

Recorded on branch `redesign-phase7-cleanup` after VHS cleanup and slim `globals.css`. Compare to the pre-redesign bar in [BASELINE.md](./BASELINE.md).

## How this was measured

- **Build:** `npm run build` with `NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e` and `NEXT_PUBLIC_SANITY_DATASET=production`.
- **Server:** `npm run start -- --port 3458` (local production server).
- **Tool:** Lighthouse 13.6.0, **mobile** form factor, **performance** category only, headless Chrome at `/usr/bin/google-chrome`.
- **Date:** 2 Dec 2026 (UTC).

## Scores (post-redesign)

| Page | Performance | LCP | CLS | TBT | Transferred weight |
|------|-------------|-----|-----|-----|--------------------|
| `/` | **89** | 3.5 s | 0.01 | 20 ms | 1,040 KiB |
| `/browse` | **85** | 4.1 s | 0 | 130 ms | 1,028 KiB |
| `/subaru/subaru-brat` | **96** | 2.8 s | 0 | 30 ms | 738 KiB |

## Delta vs. pre-redesign baseline

| Page | Performance Δ | LCP Δ | Notes |
|------|---------------|-------|-------|
| `/` | +9 | −1.1 s | Dropping VCR font and legacy global CSS reduced payload and improved LCP. |
| `/browse` | +1 | ~0 | TBT higher on this run (130 ms vs 70 ms); within normal variance for client-heavy browse. |
| `/subaru/subaru-brat` | +1 | −0.1 s | Still the lightest catalog route. |

## Screenshots

Playwright captures from `npm run test:public` live under `tests/output/screenshots/{390,1440}/` (home, browse, truck, maker, timeline, game, scan, not-found). Phase 7 PR attaches representative 390px and 1440px frames for each route.