# Lighthouse (mobile, performance only)

`npx lighthouse@13 <url> --only-categories=performance --form-factor=mobile` against `npm run start -- --port 3458` in a Linux container (numbers are noisy; compare on the same machine only).

## Baseline (Marketplace base, before Shop Tape)

| Page | Performance | LCP (s) | CLS | TBT (ms) | Transferred (KiB) |
|---|---|---|---|---|---|
| `/` | 87 | 3.59 | 0.010 | 186 | 1002 |
| `/browse` | 67 | 4.93 | 0 | 598 | 996 |
| `/subaru/subaru-brat` | 94 | 2.98 | 0 | 109 | 675 |

Baseline Playwright public suite: 48 tests passing.
