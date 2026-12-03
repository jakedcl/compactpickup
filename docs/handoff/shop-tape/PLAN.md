# Shop Tape theme: execution plan

Goal: the live site is VHS today. Build **Shop Tape** (direction A) on the Marketplace design system and ship it as ONE draft PR from branch `shop-tape-theme`. Shop Tape = the clean Marketplace catalog plus a small, consistent set of "shop ephemera": yellow masking tape, blue die-cut stickers, a blue rubber stamp. It must look like Compact Pickup and not like a generic clean template, and it must stay calm.

Jake's words: "i dont like xeroxed paper. i like subtle shit like the blue and yellow editions that give the page an identity other than clean airbnb style good modern vibecoding design." Taste: BMX skater grunge, loves software that feels good. So: restrained but unmistakable, readable, tactile hover and press.

No paper texture, no halftone, no photocopy look, no scanline bands, no blue header. (Those were directions B and C.)

Read DECISIONS.md next. It answers every question you might ask. Reference images are in `references/` (open them; `references/dir-a/*-desktop.jpg` and `*-mobile.jpg` are the target).

---

## 0. Real current state (verified Dec 2 2026)

- `origin/main` = `e3afe8f` "Restore the original VHS look (#111)". Its tree is byte-identical to tag `vhs-theme-final` (`67005c9`).
- Tag `marketplace-v1` = `a87f20d` = the commit right before #111 (Marketplace design system, share button, Browse grid/table toggle, hero-photo credit + Commons source labels, Playwright public tests).
- `e3afe8f` is a pure undo of `a87f20d`. So reverting `e3afe8f` on top of main gives a tree identical to `marketplace-v1` (checked: `git diff --stat marketplace-v1 HEAD` prints nothing).
- Lost when VHS was restored, and therefore only present again after the revert: `src/styles/tokens.css`, `src/components/ui/*` (ds primitives, `ds-index.ts`), `/styleguide` route, `src/components/catalog/*`, `src/components/truck/*`, `src/components/browse/*`, `src/lib/{sourceLabel,truckSummaryFacts,home-hero,browseView,filter-counts}.ts`, `tests/public-routes.spec.ts`, `tests/public-smoke.ts`, `playwright.config.public.ts`, the `test:public` script, the eslint raw-hex rule, `docs/internal/redesign/*`, `docs/archive/vhs-theme/*` (VHS archive incl. `VCR_OSD_MONO_1.001.ttf`), Marketplace `AGENTS.md`/`README.md`.
- Main-only non-visual fixes to keep: none. `main` has no commit after #111. (Check anyway: `git log --oneline marketplace-v1..origin/main` must list only `e3afe8f`. If it lists more, those are newer commits: keep them, resolve conflicts by keeping their non-visual intent, and note it in the PR body.)
- Hero-photo credits (COM-15) = `SourceList.tsx` + `src/lib/sourceLabel.ts` (Commons labels) and the gallery; they come back with the revert. Acceptance: `src/lib/sourceLabel.test.ts` passes and the Commons source label shows on a truck page whose sources include a commons.wikimedia.org URL.
- Hero photos upgraded in Sanity (25) need no code: content is shared by both looks.
- Existing CI: `.github/workflows/checks.yml` runs on pull_request: `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test:binder`, `npm run build`. Env: `NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e`, `NEXT_PUBLIC_SANITY_DATASET=production` (also `SANITY_STUDIO_*`). Also GitGuardian and Vercel preview. `test:public` is NOT in CI; run it locally.
- Scripts (marketplace-v1 `package.json`): `dev`, `build`, `start`, `lint`, `typecheck`, `test:binder`, `test:review-fit`, `test:public` (= build with Sanity env, then `playwright test --config playwright.config.public.ts`; port 3458; uses `/usr/bin/google-chrome` if it exists, else Playwright's own Chromium: run `npx playwright install chromium` first on the Mac).
- ESLint rule: raw hex colors are forbidden in `src/components/**/*.{ts,tsx}`. Use tokens (`ds-*` Tailwind names). Raw hex is allowed in `.css` files (`src/styles/*.css`).
- Next.js here has breaking changes: read the relevant page in `node_modules/next/dist/docs/` before writing Next-specific code (AGENTS.md says so).
- Do not touch: scanner internals, `src/lib/clip/`, `EMBED_PIPELINE`, binder logic, `sanity/` schemas, URLs/slugs, ISR (`revalidate = 3600`), `public/models/`.

## 1. Branching (the decision)

Branch `shop-tape-theme` from `origin/main`, first commit = revert of #111 (Marketplace tree back), then the Shop Tape layer on top. Why: no history rewrite, no force push, tag `marketplace-v1` untouched, a normal reviewable PR, and "switch back" stays a plain revert. Why not branch from the tag `marketplace-v1`: its commit is already an ancestor of main (before #111), so git would see main's #111 deletions as the newer change and the merge would silently keep VHS and drop the Marketplace files.

```bash
git clone https://github.com/jakedcl/compactpickup.git ~/cp-shop-tape && cd ~/cp-shop-tape   # fresh clone, clean tree
git fetch origin --tags
git worktree add ../cp-shop-tape-brief origin/handoff/shop-tape-brief      # read-only copy of this brief; never committed to the PR
git switch --no-track -c shop-tape-theme origin/main
git log --oneline marketplace-v1..origin/main                              # expect exactly: e3afe8f Restore the original VHS look (#111)
git revert --no-commit e3afe8f
git commit -m "Restore the Marketplace base (undo #111); tree equals tag marketplace-v1"
git diff --stat marketplace-v1 HEAD                                        # must print nothing
npm ci
git push -u origin shop-tape-theme
```

No `Co-authored-by` or any AI attribution in any commit message (repo rule, AGENTS.md). Commit messages: short imperative sentences like `Add tape, sticker and stamp primitives`.

The PR "Files changed" tab will show the revert (about 174 files) plus the Shop Tape work. Say so at the top of the PR body: review commit 2 onward (`git diff <revert-sha>..HEAD`) for the actual Shop Tape layer.

## 2. Design rules (the part that keeps it subtle)

Palette (exact values; Marketplace values already in `src/styles/tokens.css`):

| Role | Token | Hex | Notes |
|---|---|---|---|
| Surface | `ds-surface` | `#FFFFFF` | page and cards |
| Soft surface | `ds-surface-soft` | `#F6F6F7` | hero wash, chips, stat boxes |
| Line | `ds-line` | `#E7E7EA` | borders |
| Ink | `ds-ink` | `#0B0B0C` | text, primary buttons |
| Muted | `ds-muted` | `#6B6B76` | secondary text (5.26:1 on white, 4.87:1 on soft) |
| Interactive blue | `ds-accent` | `#2F5BFF` | links, focus ring, caret. Unchanged |
| Pale highlight | `ds-highlight` | `#FFF3B0` | search-match highlight. Unchanged, do not add more uses |
| **Tape yellow** (new) | `ds-tape` | `#FFE14A` | tape surface = `rgb(255 222 64 / .86)` over white + grain |
| **Tape ink** (new) | `ds-tape-ink` | `#161300` | 14.3:1 on tape |
| **Stamp blue** (new) | `ds-stamp` | `#0033CC` | "ink" for stickers and the stamp; 8.95:1 on white; from the VHS OSD blue |

Type: Geist (sans) for everything readable, Geist Mono for meta, as now. Tape, stamp and sticker text use `--font-ds-tape` = Geist Mono by default (uppercase, 11 to 13px, weight 600, tracking .08em to .12em). VCR OSD Mono is opt-in (DECISIONS.md D3). Never use tape type for a paragraph.

**Yellow has exactly one job: it is tape.** Anything yellow is a piece of masking tape stuck on something (kicker, year tag, active filter, current-nav strip, photo pins). No yellow buttons, backgrounds, text, borders or stickers. **Blue has exactly one job besides links/focus: it is ink**, used for the data stickers (white text on `ds-stamp`) and the stamp. Yellow = "annotated, dated"; blue = "a fact worth flagging".

Components to add (`src/components/ui/`, export all from `ds-index.ts`, each with a short usage comment, no raw hex, each with `data-identity` for the budget test):
- `TapeTag` (`data-identity="tape"`): variants `kicker`, `corner`, `chip` (active filter), `nav` (underline). Props: `shape` a|b|c (torn-end variant), children (string from data).
- `TapePins` (`data-identity="pins"`): wrapper around a photo that renders the two corner strips. One wrapper counts as one element.
- `DataSticker` (`data-identity="sticker"`): blue pill. Accepts only a string; callers get the string from `src/lib/shopTape.ts`.
- `Stamp` (`data-identity="stamp"`): decorative, `aria-hidden="true"`; its text must repeat information that is visible elsewhere on the page.
- `src/lib/shopTape.ts`: pure helpers with unit tests (add to `test:binder` file list in package.json): `cardSticker(truck)` returns `'Turbo'` or `null` (true when any engine name or config contains `turbo`, case-insensitive; check `CatalogTruck.engines` and the truck-model engines shape and use whichever carries the word); `tapeYears(truck)` returns the compact year range for the tape (`'1978–87'` style: start year + two-digit end year) or `null` when the data lacks both years; `sourceStampText(sources)` returns `'Sourced · N refs'` for N≥1, else `null`.
- CSS in `src/styles/shop-tape.css` (new), imported in `src/app/globals.css` after `tokens.css`. Start from `references/shop-tape-primitives.css` (exact values, clip-paths and SVG textures from the mockup). Tokens go into `tokens.css`.

Hard rules:
1. Stickers and tape never hold information that exists nowhere else. Tape/stamp/sticker text that duplicates visible text gets `aria-hidden="true"`; if it is the only place a fact appears, it must be real text in the DOM (not CSS content) and readable.
2. Only these elements may rotate: tape, pins, stickers, the stamp, and the Home featured photo (-1deg). Max |rotation| 8deg. Nothing else rotates. No layout shift from rotation (use `transform` only).
3. Textures are CSS gradients, clip-path, and small inline SVG data URIs. No new image files, no new font files unless D3 is opted in, no canvas, no JS animation.
4. Tape and stickers sit on the edge of a photo or on a heading, never on top of the subject of a photo and never on a photo credit.
5. Interactive things keep a 44px hit area (`dsTouchMin`) even when the visible tape is shorter. Tape, stickers and stamps are not interactive, except the active-filter tape chip, which stays a `<button>`.
6. Everything animated respects `prefers-reduced-motion`.

**Per-screen identity budget** (count of `[data-identity]` elements in the default state, after full load; a `pins` wrapper counts 1). Enforced by a Playwright test (Phase 7):

| Screen | tape | pins | sticker | stamp | total max |
|---|---|---|---|---|---|
| Home `/` | 4 (kicker, nav-current, 2 card year tags) | 1 (featured photo) | 2 | 0 | 7 |
| Browse `/browse` | 2 (page kicker, nav-current) + any active-filter chips | 0 | 3 | 0 | 5 + chips |
| Truck page | 2 (kicker, nav-current) | 1 (main photo) | 1 | 1 | 5 |
| Maker, timeline, game, scan, 404, error, styleguide | 2 (nav-current, one kicker at most) | 0 | 0 | 0 | 2 |

And per first viewport (scroll 0): at most 4 identity elements visible at 1440x900, at most 3 at 390x844. If a page is over budget, remove stickers first, then card tapes.

Sticker rule (data-supported only): a card or the truck main photo gets a blue `Turbo` sticker only when `cardSticker()` says so; show at most the first N qualifying items in render order per the budget (Home 2, Browse 3, Truck 1). No `4WD` sticker (40 of 57 trucks are 4WD; it would be wallpaper). No hand-written stickers like "22R inside" or "4.0 six".

## 3. Phases

Commit after each phase (small commits inside a phase are fine). After EVERY phase run, and fix until green:

```bash
npm run typecheck && npm run lint && npm run test:binder && npm run build   # build needs NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e NEXT_PUBLIC_SANITY_DATASET=production in the env
npm run test:public                                                         # builds again, then Playwright (public routes, 390 and 1440 screenshots to tests/output/screenshots/)
```
Network timeouts (Sanity CDN, npm, fonts): rerun up to 3 times before treating it as a failure. `git push` after each phase.

### Phase 0: setup, branch, baseline
- Do the section 1 commands. Create the draft PR now (title in the prompt) with a placeholder body so Jake can see progress.
- Run `npm run test:public`, copy baseline screenshots to `docs/internal/shop-tape/screenshots/before/{390,1440}/` (JPEG, max 1000 px wide at 390 and 1440 at desktop, quality 80; whole folder under 3 MB: pick home, browse, one truck page `/jeep/jeep-comanche-mj`-style real slug from the Browse page, maker, 404).
- Record the baseline test count (Jake expects 32 in total across the public spec; write the real number in the PR).
- Lighthouse baseline (mobile, performance only) on `/`, `/browse`, `/subaru/subaru-brat` against `npm run start -- --port 3458`: `npx lighthouse@13 http://127.0.0.1:3458/ --only-categories=performance --form-factor=mobile --output=json --quiet --chrome-flags="--headless"`. Save the numbers to `docs/internal/shop-tape/LIGHTHOUSE.md` (table: page, performance, LCP, CLS, TBT, transferred KiB). Reference numbers from the earlier Marketplace run are in `docs/internal/redesign/LIGHTHOUSE-POST.md` (/ 89, /browse 85, brat 96) but compare against your own baseline from this machine.
- Files: none in `src/`. Accept: revert commit exists, tree equals `marketplace-v1`, baseline numbers and screenshots committed, tests green.

### Phase 1: tokens and primitives
- Files: `src/styles/tokens.css` (add tape/stamp/sticker tokens, `--font-ds-tape`; also mirror `--ds-color-*` lines for the styleguide swatches), `src/styles/shop-tape.css` (new), `src/app/globals.css` (import), `src/components/ui/{TapeTag,TapePins,DataSticker,Stamp}.tsx` (new), `src/components/ui/ds-index.ts`, `src/lib/shopTape.ts` + `src/lib/shopTape.test.ts` (new; add to `test:binder` in package.json), `src/app/styleguide/StyleguideClient.tsx` (new "Shop Tape" section showing every variant, the three torn shapes, the budget rules in a short note).
- Also in this phase: keep `Button`, `Chip`, `Card`, `Badge`, `Field`, `SearchBox` visually Marketplace. Update `Chip` selected state only if a prop is needed for the tape chip (do not restyle default chips).
- Accept: styleguide renders each primitive at 390 and 1440 with correct contrast (ink on tape 14:1, white on stamp blue 8.95:1); unit tests for `cardSticker`, `tapeYears`, `sourceStampText` cover turbo in name, turbo in config, no turbo, missing years, 0 and 1 sources; no raw hex in `.tsx`; `data-identity` present.
- Verify: `/styleguide` screenshot saved; lint/typecheck/test:binder/build green.

### Phase 2: Home
- Files: `src/components/HomeScreen.tsx`, `src/lib/home-hero.ts` (only if the kicker text needs the counts), `src/components/ui/SearchBox.tsx` and `src/components/CatalogSearchSuggest.tsx` (restyle only).
- Mockup map (`references/dir-a/home-*.jpg`):
  - Yellow kicker above H1 "FIELD GUIDE · 57 TRUCKS · 15 MAKERS" = `TapeTag variant="kicker"`; numbers computed from the catalog already loaded on Home, never typed in. If the counts are not readily available, kicker says `FIELD GUIDE` only.
  - H1 "Find any compact pickup sold in the U.S." and lede: keep the existing text; Geist 600, tight tracking as now.
  - Soft hero wash `ds-surface-soft` to white gradient behind the hero.
  - Search field: white, 1.5px ink border, 12px radius, black Search button, camera/scan icon button kept (existing). Open suggestion list = existing pop shadow. Keep the existing engine suggestion rows (they come from `searchSuggestions()` in `src/lib/catalog.ts`: kind `search`, detail "Engine"). Match highlight stays `ds-highlight`.
  - Quick filter chips under search (1970s, 1980s, 4WD, Toyota, Ford) = existing Marketplace chips, counts in Geist Mono. Pull from real filter counts.
  - "Popular trucks" cards = `CatalogTruckCard`: year-range `TapeTag variant="corner"` on cards where `index % 3 === 0` (max 2 on Home) and a blue `Turbo` `DataSticker` top-right when `cardSticker()` allows (max 2 on Home).
  - Featured block (Home slideshow, `FeaturedSlideshow` in `HomeScreen.tsx`): photo gets a white 8px print border, -1deg tilt, soft shadow, and `TapePins`. No sticker here (budget).
  - Maker grid: plain Marketplace cards. Maker initials fallback uses Geist Mono, no VCR.
- Accept: home matches mockup structure at 390 and 1440; budget for Home holds; hero H1 and search are the LCP candidates (no new heavy image); search still opens, `/` focuses it (existing behavior, `find-search-focus` tests green); camera icon link `Scan a truck with your camera` present.

### Phase 3: Browse
- Files: `src/components/BrowseDeck.tsx`, `src/components/catalog/CatalogTruckCard.tsx`, `src/components/catalog/CatalogPageShell.tsx`, `src/components/browse/*` (BrowseFilterDropdown, BrowseTruckTable, BrowseViewToggle), `src/components/ui/{Chip,Select,Popover,BottomSheet,Table}.tsx` only for restyle.
- Mockup map (`references/dir-a/browse-*.jpg`):
  - Page kicker "CATALOG" tape above H1 "Browse trucks" = `TapeTag kicker`.
  - Big search field with Search button = existing.
  - Left filter sidebar card (white, 12px radius, line borders, group headers in Geist Mono caps, counts right-aligned, ink checkboxes) = restyle of the existing filter UI; keep the existing mobile bottom sheet and filter popovers.
  - **Active filter chips = tape** (`TapeTag variant="chip"` inside a `<button>` with `min-h-11`): "1970s ×", "1980s ×"; "Clear all" stays a blue link.
  - "25 trucks" count right-aligned in ink, muted label. The mockup "Sort: Oldest first" control does NOT exist today: do not build it (see section 4).
  - Cards: Marketplace cards; NO year tape on Browse; blue `Turbo` sticker on at most the first 3 qualifying cards.
  - Grid/table toggle (`BrowseViewToggle`), the table view and `?view=table` URL behavior must stay exactly as is (tests exist).
- Accept: Browse budget holds in default and in a filtered state; toggle tests green; filters, URL params, counts unchanged; keyboard: every filter reachable, focus ring visible.

### Phase 4: Truck page
- Files: `src/components/truck/{TruckDetail,TruckGallery,TruckLightbox,TruckShareButton}.tsx`, `src/components/{TruckSpecSheet,TruckEnginePanels,TruckArticlePanels,RelatedTrucks,SourceList}.tsx`, `src/components/ui/Table.tsx`.
- Mockup map (`references/dir-a/truck-*.jpg`):
  - Breadcrumb (existing).
  - Main photo: `TapePins` on top corners; rounded 12px; optional `Turbo` sticker bottom-right (only if `cardSticker()`; the mockup's "4.0 six" sticker is hand-written and is NOT built). Thumbs row below with ink border on the selected one (existing gallery behavior; keep lightbox, keyboard and credit/caption behavior).
  - Summary card (sticky on desktop): kicker tape "JEEP · 1986–1992 · MJ" (maker, year range, short model code only if it already exists in data; otherwise "JEEP · 1986–1992"); H1; summary paragraph; 6-fact grid in `ds-surface-soft` boxes with Geist Mono caps labels (existing `summaryCardFacts`); buttons "View specs" (ink) + Share (existing). `Stamp` "Sourced · N refs" top-right of the summary card from `sourceStampText()`; on mobile it sits static above the kicker, not rotated more than -4deg.
  - Mockup tabs ("Overview, Specs, Engines, Photos, Related, Sources") do not exist: do not build them.
  - Spec sheet: striped table (existing `Table`), labels Geist Mono muted.
  - Engines: cards with the hp as large Geist Mono numerals (mockup used VCR; use `font-ds-mono` unless D3 is opted in).
  - Lineage and Related cards: plain Marketplace.
  - Sources list with Commons labels and photo credits (COM-15): unchanged text and links; just restyle numbering in Geist Mono.
  - JSON-LD (`TruckJsonLd`), share button, `catalogPortableText`: no behavior change.
- Accept: Truck budget holds on the Comanche (turbo diesel engine => sticker) and on a truck without turbo (no sticker); credits and Commons labels visible; share button works; lightbox opens/closes with keyboard (Esc), focus returns.

### Phase 5: global chrome and the rest
- Files: `src/components/ui/SiteHeader.tsx`, `SiteFooter.tsx`, `src/components/GlobalSearch.tsx`, `src/components/SearchScanLink.tsx`, `src/app/(site)/{not-found,error}.tsx`, `src/app/not-found.tsx`, `src/components/catalog/CatalogNotFound.tsx`, `src/app/(site)/scan/loading.tsx`, `src/components/ui/Skeleton.tsx`, `src/components/{ManufacturerProfile,TruckTimelineCard,GameScreen,NameThatTruck}.tsx`, scan UI only through tokens.
- Mockup map: header = white, 1px line bottom border, truck icon + "Compact Pickup" wordmark, nav links muted with the **current page** shown by a `TapeTag variant="nav"` strip under the label (replaces the plain active color; keep `aria-current="page"`), search pill with `/` key hint on desktop, search + menu icon buttons on mobile (existing). Footer: line top border, muted 13px, no tape. 404, error, empty and loading states: plain Marketplace with at most one kicker tape ("404" or "LOST TAPE" style copy is NOT needed: use the existing copy, no jokes added). Skeletons: soft gray pulse (respect reduced motion).
- Keep the camera icon in the search bars and the Scan button readable; keep the sentence-case scan disclaimer.
- Maker/timeline/game/scan/binder: inherit tokens; no new identity elements except nav-current. Smoke-check each at 390 and 1440.
- Accept: no route lost its header/footer; budget table row "other" holds; 404 returns status 404 (test exists).

### Phase 6: interaction polish
- Cards: hover lifts 2px (`translateY(-2px)`) and shadow goes `shadow-ds-card` to `shadow-ds-pop`; the corner tape straightens 1.5deg; press = back to 0 lift and scale .985. Buttons: press translates 1px; chips: border darkens on hover, press scale .97. Links: underline offset animates 120ms. Thumbs: ink border transition. Use `--duration-ds-fast/base` and `--ease-ds-out`. Wrap all in `motion-safe:` / `@media (hover:hover) and (prefers-reduced-motion: no-preference)`. No animation longer than 320ms, none looping, none on page load.
- Focus: keep the existing 2px accent ring with 2px offset on all interactive elements, including tape chips and image links; visible on white and on photos (add `ring-offset-ds-surface`).
- Pointer cursor on every clickable thing (existing global rule in `globals.css` covers `button, [role=button], summary, label[for], a[href]`; verify custom clickable divs). Existing test "buttons and links use pointer cursor" must stay green; add one for a tape chip and a card link.
- Accept: keyboard tab order unchanged; with `prefers-reduced-motion: reduce` emulated in Playwright nothing moves (computed `transition-duration` is `0s` on cards and tape).

### Phase 7: QA and PR
- Contrast: compute and list in the PR: tape ink on tape, white on stamp blue, stamp text on white (with mask), muted on white and on soft, link blue on white, focus ring on photo. All text must be at least 4.5:1 (large 3:1). Use a small script or Playwright `getComputedStyle`; do not eyeball.
- Keyboard pass at 1440: Tab through Home, Browse (filters, toggle, a card), a truck page (gallery, lightbox, share), 404. Note anything unreachable and fix it.
- Mobile 390x844: no horizontal scroll (`document.documentElement.scrollWidth <= 390`), 44px targets on every button/link/chip (Playwright bounding box check on `button, a[href], [role=button]` in the header, search, filters, chips, gallery thumbs; report offenders and fix), tape/stickers do not overflow the viewport edge (stickers hang 8px outside the card: ensure the card container has enough gutter or clamp).
- Add the budget test to `tests/public-routes.spec.ts` as a `describe('shop tape identity budget')`: for home, browse, a truck page with turbo (the Comanche slug found from the catalog) and one without, `/subaru`, `/timeline`, a 404: count `[data-identity]` by type against the table in section 2 at 1440 and 390, and count those intersecting the first viewport. Update the expected test count in the PR.
- Lighthouse after, same commands as Phase 0, into `LIGHTHOUSE.md` with deltas. Gate: performance not worse than baseline by more than 3 points on any page, LCP not worse by more than 0.3 s, transferred KiB not up by more than 40 KiB. If it fails: remove the grain SVG from card tape first, then drop `TapePins` on mobile.
- Screenshots: final 390 and 1440 for home, browse (default and with 2 filters active), a turbo truck page, a non-turbo truck page, a maker page, 404, styleguide Shop Tape section, into `docs/internal/shop-tape/screenshots/after/{390,1440}/` (JPEG, whole `docs/internal/shop-tape/screenshots/` folder under 6 MB). Write `docs/internal/shop-tape/COMPARE.md`: for each screen, mockup file name, screenshot file name, and one line "matches / differs because ...".
- Docs: update `AGENTS.md` (look = "Shop Tape on the Marketplace design system", mention `src/styles/shop-tape.css`, the four primitives, the budget, `docs/internal/shop-tape/README.md`), `README.md` look section, and write `docs/internal/shop-tape/README.md` (rules from section 2, budget table, how to add a sticker, how to switch back). Do not commit the brief folder itself.
- Final commit order: code, tests, docs, screenshots. Then fill in the PR body, keep it **draft**, and finish with the checklist in the prompt.

### Phase 8 (optional, last, one separate commit so Jake can drop it): one OSD touch
Only after phases 0 to 7 are fully green. Truck page main photo only: a small bottom-left caption in white Geist Mono 12px with a dark text shadow showing the production year range (e.g. `1986–1992`), `aria-hidden`, never over the photo credit, never yellow (yellow stays tape). Reference: `references/dir-b-optional/b-truck-photo-osd-overlay.jpg`. If it adds anything beyond about 25 lines of code or hurts the budget, skip it and list it under "Not built". No scanlines, no REC brackets, no blue header (Jake did not choose direction B).

## 4. Mockup-only bits: default decisions

| Mockup bit | Exists today? | Decision |
|---|---|---|
| Engine-family suggestion "Engine: 22R family" | No. Search suggestions list individual engine terms (`kind: 'search'`, detail "Engine") | Not built. Restyle the existing engine suggestion rows only |
| "Sort: Oldest first" control | No | Not built. Listed in "Not built" |
| "Show 13 more" in filter groups | The existing filter UI has its own show-more | Keep existing behavior and restyle |
| Truck-page tabs (Overview, Specs, Engines, ...) | No | Not built |
| "Jump to specs" / "Sources (4)" buttons | "View specs" exists; no Sources button | Keep "View specs" + Share. Sources button not built |
| "Truck of the week" block | No; Home has the featured slideshow | Not built; featured slideshow gets the print-border + `TapePins` treatment |
| Hand-written stickers ("22R inside", "4.0 six", "4WD" on every 4WD) | n/a | Not built. Only data-derived `Turbo` |
| "Field guide · 57 trucks · 15 makers" kicker | Counts exist in loaded data | Built from real counts, or `FIELD GUIDE` alone |
| Stamp "Sourced · 4 refs" | Sources list exists | Built from the real source count |

## 5. Not built / held (initial list; add to it as you go)
Sort control, truck tabs, Sources button, Truck of the week, engine-family grouping, hand-written stickers, VCR font, OSD overlay if skipped. Items that need Jake: see DECISIONS.md "Held for Jake".
