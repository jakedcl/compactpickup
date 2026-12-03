# Reference index

Verbatim copies from tag `vhs-theme-final` (`67005c9969749ba2ed7e49dc77bb24ec8ed2a491`). TypeScript and TSX files are stored with a `.txt` suffix so they are not typechecked, linted, or compiled. CSS is not imported by the running app.

Original paths are relative to the repository root at that tag.

## Tokens, global CSS, and Tailwind

| File | Original path | What it does |
|---|---|---|
| `globals.css` | `src/app/globals.css` | `@font-face` for VCR OSD Mono, Tailwind v4 `@import "tailwindcss"` and `@theme inline` (`--font-sans` / `--font-mono`), `:root` tokens, body defaults, header/footer, buttons, chips, cards, glance/spec tables, gallery, lightbox, quiz (shared), related chips, reduced-motion override |
| `postcss.config.mjs.txt` | `postcss.config.mjs` | Tailwind v4 PostCSS plugin only: `@tailwindcss/postcss` |
| `root-layout.tsx.txt` | `src/app/layout.tsx` | Root HTML shell; imports `globals.css`. Also loads Geist variables that the visible UI does not use |
| `site-layout.tsx.txt` | `src/app/(site)/layout.tsx` | Skip link, header, footer, scan chrome, site search; imports `home-game.css` |
| `VCR_OSD_MONO_1.001.ttf` | `public/VCR_OSD_MONO_1.001.ttf` | The UI font (75,864 bytes) |
| `truck-icon.png` | `public/truck-icon.png` | Header mark icon (32×32 in the header CSS) |

## Boot, tapes, and sound

| File | Original path | What it does |
|---|---|---|
| `vhs-hero.css` | `src/components/vhs-hero.css` | Boot overlay (noise, bars, roll, scanlines, vignette, OSD typography, keyframes) and cassette shelf styles |
| `VhsBoot.tsx.txt` | `src/components/VhsBoot.tsx` | Boot sequence phases, canvas static, skip/keyboard/click to end |
| `vhsSession.ts.txt` | `src/lib/vhsSession.ts` | `cp-vhs-boot` session flag and `prefersReducedMotion()` |
| `TapeShelf.tsx.txt` | `src/components/TapeShelf.tsx` | Horizontal cassette shelf (not mounted on the home page at this tag; styles still ship because `HomeScreen` imports `vhs-hero.css`) |
| `TapeBlank.tsx.txt` | `src/components/TapeBlank.tsx` | Catalog 404: “This tape is blank” |
| `vhsClick.ts.txt` | `src/lib/vhsClick.ts` | Square-wave tick helper (`arm` / `blip`). Not imported elsewhere at this tag |
| `HomeScreen.tsx.txt` | `src/components/HomeScreen.tsx` | How home composes boot, logos, search, scan button, and slideshow |

## Search, browse, and chrome

| File | Original path | What it does |
|---|---|---|
| `find.css` | `src/components/find.css` | Browse search, filters, chips, result cards, suggestion list, `/` find dialog |
| `SiteSearch.tsx.txt` | `src/components/SiteSearch.tsx` | Slash-key (and `cp-open-search`) find dialog |
| `SearchSuggest.tsx.txt` | `src/components/SearchSuggest.tsx` | Suggestion rows (still + title + detail) |
| `SiteHeader.tsx.txt` | `src/components/ui/SiteHeader.tsx` | Sticky mark + Browse/Timeline (Exit on `/game`) |
| `SiteFooter.tsx.txt` | `src/components/ui/SiteFooter.tsx` | “Field guide” + jakedcl.com |
| `PageHeader.tsx.txt` | `src/components/ui/PageHeader.tsx` | Kicker, title, lede |

## Home, game, scan, binder

| File | Original path | What it does |
|---|---|---|
| `home-game.css` | `src/components/home-game.css` | Home logo row and glitch/float animations, home search/scan layout, game HUD and choices |
| `scan.css` | `src/app/(site)/scan/scan.css` | Scanner page, including `.vhs-progress` track and fill |
| `demo.css` | `src/components/scan/demo.css` | Scanner demo sweep/grid/tick animations |
| `VhsProgressBar.tsx.txt` | `src/components/ui/VhsProgressBar.tsx` | Accessible progress meter used by the scan UI |
| `vhsPortableText.tsx.txt` | `src/components/vhsPortableText.tsx` | Portable Text mapping (section headings, prose tags) |
| `binder.css` | `src/app/binder/binder.css` | Private binder/admin screen, same tokens |

To restore a file into a working tree, strip the `.txt` suffix and put it back at the original path (or import it from a new path). Do not import these copies from `docs/archive/` in the Compact Pickup app itself.
