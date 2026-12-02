# Screenshots

These were captured from a local production build of tag `vhs-theme-final` (commit `67005c9969749ba2ed7e49dc77bb24ec8ed2a491`), not from the redesign and not from fallback mockups.

How:

- `npm run build` then `npm run start -- --port 3460` in a checkout of the tag
- Public Sanity reads only: `NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e`, `NEXT_PUBLIC_SANITY_DATASET=production` (and the matching Studio public ids). No secrets.
- Headless Chrome (`/usr/bin/google-chrome`) driven with Playwright
- Viewports: 390×844 and 1440×900, device scale factor 2, dark color scheme
- Boot overlay skipped so the catalog UI is visible: `sessionStorage['cp-vhs-boot'] = '1'` and `prefers-reduced-motion: reduce`
- Files are the first screen (not full-page captures). Names are `{page}-{width}.png`

| File | Page |
|---|---|
| `home-390.png`, `home-1440.png` | `/` |
| `browse-390.png`, `browse-1440.png` | `/browse` |
| `truck-390.png`, `truck-1440.png` | `/subaru/subaru-brat` |
| `timeline-390.png`, `timeline-1440.png` | `/timeline` |
| `game-390.png`, `game-1440.png` | `/game` |
