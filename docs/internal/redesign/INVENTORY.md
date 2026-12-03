# Compact Pickup: redesign discovery inventory

Read-only audit of `/workspace/compactpickup` (main, Dec 1 2026) plus a read-only Sanity query (project xbw6uf6e / production, published perspective). No repo files were changed.

## 1. Route map

Root layout `src/app/layout.tsx` (Geist fonts loaded but unused; body font is the VCR font). `(site)` group layout adds skip link, `SiteHeader`, `SiteScanChrome` (scan session + consent island), `SiteFooter`, `SiteSearch` overlay.

| Route | File | What it does | Key components | Data |
|---|---|---|---|---|
| `/` | `(site)/page.tsx` | Home: logo row, search w/ suggestions, "Scan a truck", slideshow of truck stills, "Make it a game" | `HomeScreen`, `VhsBoot`, `SearchSuggest`, `SanityImage` | `getHomePageData` (manufacturersQuery, cached tag `home-shelf`), `getGameDeck` (allTruckImagesQuery, same tag), `getCatalog` (catalogQuery) |
| `/browse` | `browse/page.tsx` | Search + filter grid (maker, decade, drive, engine, market, gears), URL-synced | `BrowseDeck`, `SearchSuggest`, `find.css` | `getCatalog` (catalogQuery) |
| `/timeline` | `timeline/page.tsx` | Trucks grouped by decade, one still each | `TruckTimelineCard`, `PageHeader` | `getTimelineTrucks` (timelineQuery) |
| `/game` | `game/page.tsx` | "Name that truck": 10 questions, 4 choices, 15s timer, best streak in localStorage | `GameScreen`, `NameThatTruck` | `getGameDeck`; deck logic `lib/gameDeck.ts` |
| `/scan` | `scan/page.tsx` | Photo identifier (crop + SigLIP2 in the browser, match via API), demo mode, correction step | `scanner.tsx` (782 lines), `Demo*`, `ScanModeTabs`, `ScanTruckSearch`, `VhsProgressBar` | `getCatalog` -> `toScanTruck`; POST `/api/scan` |
| `/[manufacturer]` | `[manufacturer]/page.tsx` | Maker profile + model list | `ManufacturerProfile`, `PageHeader` | `manufacturerBySlugQuery`, `truckModelsByManufacturerQuery` / `groupedTruckModelsQuery` (catch-all "More..." / "Other") |
| `/[manufacturer]/[model]` | `[model]/page.tsx` | Truck detail: hero, glance facts, spec sheet, engines, article panels, photos grid + lightbox, related, overview (portable text), sources | `TruckModelView` (client), `TruckSpecSheet`, `TruckEnginePanels`, `TruckArticlePanels`, `RelatedTrucks`, `SourceList`, `Lightbox`, `DataPanel` | `truckModelBySlugQuery`; `generateStaticParams` from `truckParamsQuery`; redirects to canonical maker slug |
| `/catalog-miss`, `not-found` | | 404 ("This tape is blank"); `proxy.ts` rewrites unknown catalog paths to a real 404 | `TapeBlank` | `lib/catalogPaths.ts` |
| `/binder` (+ `/binder/review-fit`) | `app/binder/*` | Private admin: email-code login, photo review/approve, upload, fingerprint queue, coverage list. `noindex`, `force-dynamic` | `BinderShell`, `dashboard*`, `review-mode`, `upload-panel`, `fingerprint-queue`, `coverage-list`, `model-combobox` | Neon (Postgres + pgvector), R2; not Sanity pages |
| `/studio/[[...tool]]` | `studio/` | Embedded Sanity Studio | next-sanity | |
| `/admin` | next.config redirect | -> `/studio` | | |
| `/api/catalog` | | JSON catalog for the global search overlay | | `getCatalog` |
| `/api/scan`, `/api/scan/submit` | | Match a fingerprint; visitor consent submissions | | Neon |
| `/api/auth/{request,verify,logout}` | | One-time email code (Resend), admin only | | |
| `/api/admin/*` (8 routes) | | Photo/coverage/review/uploads/sanity-sync for signed-in admin (guarded in `proxy.ts`) | | |
| `sitemap.xml`, `robots.txt`, OG/icons | `sitemap.ts`, `robots.ts`, `opengraph-image.png` | Static pages + all makers + all trucks; robots disallows `/studio/`, `/binder`, `/api/` | | `getManufacturerParams`, `getTruckParams` |

Notes: all public pages use `revalidate = 3600`. Redirects: `/more` -> `/other`. Cache tag `home-shelf` (1h `unstable_cache`) feeds home logos and the game/slideshow deck; "Retry" buttons call a server action that `updateTag('home-shelf')`.

## 2. Features: core vs. gimmick

| Feature | Where | Verdict |
|---|---|---|
| Truck detail page (spec sheet, engines, gallery, related, article, sources) | `TruckModelView` + 6 child components | **Core.** The product. |
| Browse + filters + URL state | `BrowseDeck`, `lib/catalog.ts` (359 lines of filter/search logic) | **Core.** Keep logic, rebuild UI. |
| Search / suggest (multi-field ranking) | `SearchSuggest`, `SiteSearch` overlay (keyboard shortcut, `/api/catalog`), home search | **Core.** Three separate search UIs to consolidate. |
| Maker pages | `[manufacturer]` | **Core**, thin. Only 7 of 16 makers have logos. |
| Timeline | `/timeline` | Useful secondary; a simple grouped grid. |
| Related trucks (predecessor / successor / siblings) | `RelatedTrucks` | **Core** (lineage is a differentiator). |
| Photo lightbox | `ui/Lightbox` | **Core** utility (swipe, keys, aria-live). |
| Sources | `SourceList` | **Core** (credibility). |
| Scanner (camera/upload identify) | `/scan`, `components/scan/*`, `lib/clip`, `lib/binder/scan*` | **Differentiator**, not gimmick, but its UI is a big separate surface. Heavy logic: do not touch (see `docs/scanner.md`). |
| Scan consent island + save-photo | `ScanConsentIsland`, `ScanSessionProvider` (global, mounted in `(site)` layout) | Supporting; global chrome. |
| Name That Truck game | `/game`, `NameThatTruck`, `gameDeck.ts` (tested) | **Gimmick / engagement.** Own header variant (`SiteHeader`/`SiteFooter` special-case `/game`). |
| Home slideshow + "Make it a game" | `HomeScreen` | Gimmick. Also adds the hydration shuffle complexity. |
| VHS boot intro | `VhsBoot` (160 lines) + `vhs-hero.css` | **Pure gimmick.** Drop. |
| Tape shelf | `TapeShelf` (172 lines) | **Dead code**: never rendered (only its `ShelfManufacturer` type is imported by `HomeScreen` and `getContent.ts`). Tape CSS is dead too. |
| VHS click sound | `lib/vhsClick.ts` | **Dead** (no callers). |
| 3D model field | schema `model3d`, queried, 2 trucks have it | **Not rendered anywhere.** Free to ignore or build. |
| Binder admin | `app/binder/*` (13 files, 720 lines CSS) | Internal. Needs a restyle only so it does not break when tokens change. |

## 3. VHS coupling

**VHS-specific (replace/delete):**
- `components/VhsBoot.tsx`, `components/vhs-hero.css` (570 lines; 62 VHS-word hits, `.boot-*` and `.tape-*` rules), `lib/vhsSession.ts` (boot flag; `prefersReducedMotion` helper is reused by the game, so keep that function), `lib/vhsClick.ts`, `components/TapeShelf.tsx` (dead), `components/TapeBlank.tsx` (404 copy, "This tape is blank"), `ui/VhsProgressBar.tsx` (+ `.vhs-progress*` in scan.css), `createVhsPortableTextComponents` in `vhsPortableText.tsx` (name only; the code is generic).
- `public/VCR_OSD_MONO_1.001.ttf` and the `@font-face` + `@theme inline` font override in `globals.css` (every `--font-*` token points at it; Geist is loaded in `layout.tsx` but unused).
- `--osd`, `--osd-deep`, `--osd-mid`, `color-scheme: dark`, `html/body` background. `--osd-deep` is used in ~8 places across home-game, scan, demo, binder CSS.
- Class names with `vhs-` (`vhs-logo`, `vhs-logo-container`, glitch/float keyframes on home logos), copy ("Signal lost", "tape", "Field guide" footer), `.reel*`, `.deck-status`, `.site-find` (unused).
- Metadata title "This tape is blank".

**Generic and reusable (keep the logic, restyle):** `PageHeader`, `SectionHeading`, `Lightbox` (logic), `SanityImage` (loader, blur, hotspot crop), `DataPanel` (label/value dl), `SearchSuggest`, `SiteSearch` behavior, `lib/catalog.ts`, `truckDisplay.ts`, `contentSections.ts`, `gameDeck.ts`, `find-search-focus.ts`, all scan/binder logic.

**CSS: look-only vs. layout** (my estimate from rule inspection and var/hex use; not measured per rule):

| File | Lines | Rules | Hex | `rgba(` | `px` | `var(--` | Replaceable "look" | Layout worth keeping |
|---|---|---|---|---|---|---|---|---|
| `globals.css` | 1141 | 183 | 35 | 56 | 167 | 135 | ~55% (colors, borders, fonts, uppercase/letter-spacing, button/chip skin) | ~45% (page grid, header, hero crop, lightbox, gallery, breakpoints) |
| `home-game.css` | 645 | 112 | 3 | 19 | 138 | 51 | ~60% (logo glitch, VHS flash, OSD panels) | ~40% (quiz layout, slideshow frame) |
| `find.css` | 588 | 76 | 52 | 27 | 114 | 12 | ~65% (almost all raw colors, little tokenized) | ~35% (filter sheet, grid, sticky toolbar, suggest list) |
| `vhs-hero.css` | 570 | 93 | 43 | 23 | 109 | 2 | ~95% | delete |
| `scan.css` | 447 | 65 | 0 | 9 | 68 | 58 | ~50% | ~50% |
| `demo.css` | 372 | 60 | 0 | 9 | 42 | 53 | ~50% | ~50% |
| `binder.css` | 720 | 113 | 9 | 18 | 143 | 35 | ~50% | ~50% (admin; can lag behind) |
| **Total** | **4483** | 702 | 142 | 161 | 781 | 346 | **~60% look-only** | ~40% layout |

Roughly 2,700 CSS lines are skin; the rest is structure to port into the new system. Because `scan.css`, `demo.css` and `binder.css` already use `var(--*)` heavily, re-pointing tokens re-skins them cheaply.

## 4. Design-system state

- **Tokens** (`:root` in `globals.css`): colors (`--osd*`, `--ink`, `--muted`, `--faint`, `--line*`, `--accent`, `--accent-ink`, `--ok`, `--bad`), 9-step spacing `--space-1..9`, `--measure`, `--page`, `--header`, 2 font vars. **Missing:** radius, shadow, type scale, z-index, motion, breakpoints, surface/elevation roles, light theme (dark only).
- **Not followed:** 142 raw hex across CSS (`find.css` 52, `vhs-hero.css` 43, `globals.css` 35, `binder.css` 9, `home-game.css` 3) plus 14 in `TapeShelf.tsx` (dead). `#ffe14a` (= `--accent`) appears 32 times; `#00115a` (= `--osd-deep`) 7 times, `#0033cc` twice. ~780 raw `px` values. 8 inline `style={{}}` uses in TSX.
- **Tailwind v4:** installed (`@import "tailwindcss"`, `@theme inline` only for fonts). Used in 3 of ~481 `className` attributes (e.g. `hover:scale-110 transition-transform` on home logos). Effectively unused.
- **Shared components:** `components/ui/` has 6 files: `SiteHeader`, `SiteFooter`, `PageHeader`, `SectionHeading`, `Lightbox`, `VhsProgressBar`. No Button, Chip, Card, Input, Panel, Dialog, Tabs or Field component. Everything else is feature-owned.
- **Global CSS:** all plain global classes, no modules, no scoping. Class prefixes by file (`find-`, `scan-`, `demo-`, `binder-`, `quiz-`, `boot-`, `tape-`).
- **Duplicated patterns (same idea, different classes):**
  - Buttons: `.btn`, `.btn-accent`, `.home-play-btn`, `.find-text-button`, `.find-done`, `.related-chip` (a `.btn`), `.binder-bulk-buttons`.
  - Chips/toggles: `.chip`, `.find-chip`, `.related-chip`, `.binder-chips`, `.quiz-choice`.
  - Cards: `.card*` (global, mostly unused), `.find-card`, `.scan-guess-card`, `.binder-card`, `.home-slide`, `TruckTimelineCard`, maker-list rows. Truck image+title+meta card is reimplemented at least 4 times.
  - Panels: `.data-panel`, `.engine-panels`, `.demo-panel`, `.scan-panel`, `.scan-page-panel`, `.fp-panel`.
  - Search: three UIs (home form, `/browse` field, global overlay) sharing `SearchSuggest`.
  - Tables: none (spec data is `dl` rows in `DataPanel`).
  - Forms: ad hoc inputs in home, find, scan truck search, binder login/upload.
  - Empty/error/loading: copy and markup repeated per page ("Signal lost").
- Breakpoints: 520 / 800 px in globals, 4-5 `@media` blocks in each other file; 6 `prefers-reduced-motion` blocks.

## 5. Content and data shape

Counts below are from Sanity published docs on Dec 1 2026. **Note: 57 truck models, 16 manufacturers** (not 51).

**truckModel fields** (`sanity/schemaTypes/truckModel.ts` + `truckSpecFields.ts`): title, slug, manufacturer (ref), yearRange, `content` (portable text: block h1-h3, quote, bullet/number lists, strong/em/code; **image** with alt + caption + hotspot), `model3d` (file, unrendered) + attribution, then spec groups: identity & lineage (generation, displayTitle, nameplate, predecessor, successor, siblings: each `{truck ref, name, relation}`), production (productionStart/End, yearBasis, productionNotes, internalCodes, assemblyPlants, markets), powertrain (bodyStyles, bedLengths, trims, transmissions, drivetrains, `engines[]` {name, displacement, config, hp, torque, years, notes}), specs (`dimensions` {wheelbaseIn, lengthIn, widthIn, heightIn arrays}, curbWeight, payload, towing, launchMSRP), editorial (summary, longDescription, collectibility), provenance (sources[], dataConfidence, dataReviewedAt). **manufacturer:** name, slug, logo, founded, hq, country, website, description, compactPickupHistory, isCatchAll, featured.

**Layout-driving rules in code:** `contentFlags` hides portable-text H2s that duplicate structured data (Engines, Specifications, Related models, Sources). `parseArticleSections` splits the article into Overview / Trims-bodies-drivetrains / Highlights panels. "Null" strings are treated as missing (`cleanText`). Catch-all makers ("More...", "One-Off's") group small makers on one page. Title display helpers `modelTitle` / `displayModelTitle` strip the make prefix. **Slugs are URLs; never change them.**

**Field coverage (of 57 trucks):** summary 57, engines 57, sources 57, related links 57, long description 56, dimensions 54, towing 22, launch MSRP 6, collectibility 0, 3D model 2. Manufacturers with a logo: 7 of 16.

**Images:** 127 gallery images total, 1-6 per truck (1 image: 16 trucks, 2: 22, 3: 13, 4: 3, 5: 2, 6: 1). Every truck has at least one. The hero is simply the first gallery image (CMS order).
- Hero width: 26 of 57 are under 1000 px; 39 are under 1600 px; median ~1214 px; smallest 250 px (`pup`), then 382 (`ranger-2`), 400 (`pickup`), 450 (`tacoma-2`, `hummer-h3t`), 500 (`t100`, `dodge-dakota-2`). A 1120 px full-bleed hero will look soft for about half the catalog. 0 portrait heroes; all have alt text; 51 have no caption.
- Implication: the design must tolerate small/mixed-ratio photos (fixed crop frames, blurred LQIP, no full-bleed heroes) or a photo-upgrade pass must precede it.

## 6. Tests and tooling

- Commands: `npm run lint` (eslint), `typecheck` (tsc), `test:binder` (node:test via tsx; 21 test files covering binder, clip crop, scan flow, `catalogPaths`, `gameDeck`, `home-slideshow`, `find-search-gesture/focus`), `test:review-fit` (Playwright), `build` (prebuild installs the SigLIP vision model), `typegen`.
- CI (`.github/workflows`, on pull_request): `typecheck`, `lint`, `test:binder`, `build`. **Playwright is not in CI.**
- Playwright: one spec, `tests/review-fit.spec.ts`; it only checks the **binder review screen fits viewports** (starts the built app on 3457 with `REVIEW_FIT=1`). **No tests cover public pages, no visual regression, no a11y or Lighthouse checks.** A redesign has no safety net; the plan should add smoke/screenshot tests first.
- Unit tests that touch UI logic and must keep passing: `gameDeck`, `home-slideshow`, `find-search-*`, `catalogPaths`, scan visitor-flow tests. Changing `lib/catalog.ts` search ranking has no direct unit test.
- Previews: Vercel previews sit behind Deployment Protection (plain curl gets 302). Verify by building the PR locally and loading in headless Chrome (`/usr/bin/google-chrome` + Playwright; bundled browsers not installed), or use Vercel's protected-access flow. Env needs `NEXT_PUBLIC_SANITY_PROJECT_ID`/`DATASET` to build; Neon/R2 are lazy.
- Next.js is v16: AGENTS.md requires reading `node_modules/next/dist/docs/` before coding. Squash-only merges, no AI co-author trailers, no CI additions unless asked.

## 7. Risks and constraints

- **SEO:** keep URL structure and slugs (`/[maker]/[model]`, canonical redirect to maker slug). `buildShareMetadata` gives canonical + OG + Twitter per page; truck OG image comes from the hero via Sanity (1200x630). Titles use "· Compact Pickup". Sitemap and robots are fine; no JSON-LD today (opportunity: Vehicle/Product/BreadcrumbList). Replace "tape" metadata strings. `generateStaticParams` + hourly ISR must stay.
- **Performance:** Lighthouse `/browse` was 77, LCP 4.9 s (from the earlier audit; not re-run here). Known weight: the browse page ships the whole catalog JSON to the client and filters client-side; `HomeScreen` is a large client component that also fetches the full catalog and cycles images; `TruckModelView` is fully client-side (`'use client'`), so the truck page ships `PortableText` and parsing to the browser; all CSS is global (home page loads find.css + home-game.css + vhs-hero.css). Images go through a custom Sanity loader with LQIP; `deviceSizes`/`imageSizes` are customized and `remotePatterns` must stay `cdn.sanity.io/images/**`. Fonts: Geist is loaded but unused today; the VCR TTF is 76 KB. The new design should pick one font stack and drop the other.
- **Accessibility:** good base to keep (skip link, focus-visible ring, aria-live in lightbox, combobox roles in search, reduced-motion blocks, `inert` handling). Risks: dark-only theme with translucent white text tokens (check contrast), no light mode, 44 px targets are partly enforced, boot overlay hides content behind `inert` until finished.
- **Mobile-first + look:** a standing project rule. The VHS look rule in `AGENTS.md` ("Keep the VHS look (status bar, VCR font) consistent") and the AGENTS.md intro ("styled like an old VHS recording") **directly conflict with a redesign: update AGENTS.md/README in the same PR.**
- **Hour-long cache:** tag `home-shelf` caches manufacturers and image rows for 1 h; image order changes in Sanity (e.g. the BRAT hero swap) take up to an hour to show on the home/game deck, and truck pages revalidate hourly. Any new home or card data needs the same tag or `revalidate`, and "live" should only be claimed once production is READY plus the cache has rolled.
- **Constraints from AGENTS.md and project rules:** don't touch scanner internals, `EMBED_PIPELINE`, `src/lib/clip/` or binder logic (restyle only); scanner pages must keep working with the model in `public/models` and the consent island; no hardcoded fallback content (content stays in Sanity); real data only, don't delete published trucks or change slugs; US model years; public repo keeps internal docs in `docs/internal/`; never rewrite main history; no secrets in output.
- **Other risks:** `proxy.ts` matcher runs on all non-asset routes (404 rewrite for unknown catalog paths); the `/game` route special-cases header/footer; global CSS means a partial migration will have class collisions, so migrate by route with a new prefix or CSS modules.

## 8. Three redesign scopes

| | A. Reskin | B. Reskin + rebuilt key templates | C. Full information-architecture rethink |
|---|---|---|---|
| What | New tokens (color, type, radius, shadow), swap font, delete VHS bits, restyle existing classes | A, plus new design system primitives (Button, Chip, Card, Panel, Field, Dialog, Tabs) and rebuilt Home, Browse, Truck detail, Maker, Timeline using them; scanner/game/binder re-skinned via tokens | B, plus new nav and structure: compare trucks, lineage/timeline as first-class, collections by use, richer maker pages, search-first home, photo upgrades, JSON-LD |
| Files touched | ~25-30 (7 CSS, `layout.tsx`, 6 `ui/` files, delete ~7 VHS files) | ~70-90 (new `components/ui/*` ~10-12 files, ~15 page/feature components rewritten, CSS consolidated into token + component layer, ~25 files lightly edited) | ~120+ (B plus new routes, new GROQ queries and likely small schema additions, content edits in Sanity, tests) |
| Risk | Low; looks like "VHS minus color" and keeps duplicated patterns | Medium; needs route-by-route migration and tests | High; touches SEO/URLs, content pipeline, and needs approval at each phase |
| Prereqs | None | Add Playwright smoke + screenshot tests for public routes first; decide font/brand/palette | Everything in B + content plan + photo sourcing for the ~26 low-res heroes |
| Fit for "serious, professional" | Partial | **Best value**: fixes both the look and the "tokens/props/variants" gap | Most ambitious; best done after B ships |

Recommendation: B, executed in phases: (0) public-route Playwright smoke + screenshots and Lighthouse baseline; (1) tokens + primitives + AGENTS.md update; (2) shell (header/footer/search); (3) truck detail; (4) browse + home; (5) maker/timeline/404/game; (6) scan/binder re-skin through tokens; (7) delete VHS and dead code, enforce "no raw hex" lint.
