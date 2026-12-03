# Lighthouse (mobile, performance only)

`npx lighthouse@13 <url> --only-categories=performance --form-factor=mobile` against `npm run start -- --port 3458`, in a Linux container. Single runs are noisy on this machine (the same build moved by up to 15 points between runs), so after is shown twice. Compare on the same machine only.

Gate (PLAN.md Phase 7): performance not more than 3 points worse, LCP not more than 0.3 s worse, transferred KiB not more than 40 KiB higher.

| Page | Run | Performance | LCP (s) | CLS | TBT (ms) | Transferred (KiB) |
|---|---|---|---|---|---|---|
| `/` | before | 87 | 3.59 | 0.010 | 186 | 1002 |
| `/` | after 1 | 84 (-3) | 3.88 (+0.29) | 0 | 215 | 996 (-6) |
| `/` | after 2 | 89 (+2) | 3.58 (-0.01) | 0 | 94 | 972 (-30) |
| `/browse` | before | 67 | 4.93 | 0 | 598 | 996 |
| `/browse` | after 1 | 69 (+2) | 4.13 (-0.80) | 0 | 685 | 1001 (+5) |
| `/browse` | after 2 | 82 (+15) | 3.59 (-1.34) | 0 | 344 | 1001 (+5) |
| `/subaru/subaru-brat` | before | 94 | 2.98 | 0 | 109 | 675 |
| `/subaru/subaru-brat` | after 1 | 93 (-1) | 2.94 (-0.04) | 0 | 136 | 679 (+4) |
| `/subaru/subaru-brat` | after 2 | 93 (-1) | 3.03 (+0.05) | 0 | 124 | 679 (+4) |

Result: inside the gate on every page and run. The Shop Tape layer adds one small CSS file (inline SVG textures), no images and no fonts. The worst single run (`/` after 1) sits exactly at the gate edge and the second run of the same build is better than the baseline, so this is run-to-run noise rather than a regression.
