# VHS theme spec

A tool-agnostic description of Compact Pickup's original VHS blue/yellow UI, taken from the code at tag `vhs-theme-final` (commit `67005c9969749ba2ed7e49dc77bb24ec8ed2a491`). Values below are quoted from those files. Do not invent new tokens; if something is missing, look in `reference/`.

The live home page at this tag is a logo row, search, a "Scan a truck" button, and a slideshow — not a cassette shelf. The cassette shelf (`TapeShelf`) and its CSS still live in the source and are included in this kit.

## Feel

A videotape on-screen display: a flat, saturated OSD blue field, one yellow accent, and a single chunky monospaced face in almost-all caps. Controls are slightly translucent white rectangles with a 2px corner and a 44px minimum hit area. Type is letter-spaced and uppercase for chrome (nav, kickers, buttons, chips); body copy stays the same face but in sentence case at 17px. The boot sequence is the only place that goes full CRT (noise, scanlines, color-bar wipe, tracking, chromatic title). After that the catalog is calm and readable: yellow labels, pale ink, thin hairline dividers, truck photos in 4:3 or 16:10 stills. It should feel mechanical and a bit playful, not noisy and not skeuomorphic everywhere.

## Palette

Declared in `reference/globals.css` on `:root`. `color-scheme: dark`.

| Token | Value | Role |
|---|---|---|
| `--osd` | `#0033cc` | Page and header background |
| `--osd-deep` | `#00115a` | Recessed wells (empty stills, heroes, scan preview) |
| `--osd-mid` | `#0026a8` | Mid blue (token exists; most surfaces use `--osd` or a dark translucent overlay) |
| `--ink` | `#f4f7ff` | Primary text |
| `--muted` | `rgba(244, 247, 255, 0.74)` | Secondary text, footer, hints |
| `--faint` | `rgba(244, 247, 255, 0.48)` | Token for still-fainter text |
| `--line` | `rgba(244, 247, 255, 0.22)` | Hairline borders and grid gaps |
| `--line-strong` | `rgba(244, 247, 255, 0.4)` | Stronger borders (data panels, gallery tiles) |
| `--accent` | `#ffe14a` | Yellow: kickers, current nav, accent buttons, focus, search borders |
| `--accent-ink` | `#161300` | Text on accent yellow |
| `--ok` | `#b8ffd0` | Correct quiz / success |
| `--bad` | `#ffb4bc` | Incorrect quiz / error |

Hard-coded companions that appear next to these tokens (do not treat as extra `:root` tokens):

- Accent hover `#fff3a3`, accent active `#e6c200`
- Current-page nav uses the same hover/active yellows
- Translucent control fill `rgba(255, 255, 255, 0.18)` / hover `0.32` / active `rgba(0, 0, 0, 0.4)`, border `rgba(255, 255, 255, 0.45)` / hover `0.75` / active `#fff`
- Card surface `rgba(0, 10, 40, 0.28)`; spec/glance cells `rgba(0, 12, 48, 0.45)`; data-panel head `rgba(0, 12, 48, 0.7)`
- Search field background `rgba(0, 0, 0, 0.45)` with a 1px `--accent` (or `#ffe14a`) border
- Boot overlay background `#0026b0`; color bars `#001166`, `#f4f7ff`, `#0033cc`, `#9bb6ff`, `#001a66`
- Title chromatic shadow `3px 0 rgba(255, 40, 80, 0.75), -3px 0 rgba(80, 255, 255, 0.7)`
- Cassette shell is not blue: gradient `#2a2a2a` to `#0e0e0e`, sticker paper `#f3efe2`, ink on the sticker `#141414` / `#1a1a1a`

Brand tape-band colors in `TapeShelf.tsx` (only used if you mount the shelf): Toyota `#eb0a1e`, Ford `#003478`, Chevy `#c99700`, GMC `#cc1f1f`, Nissan `#c3002f`, Mazda `#111111`, Isuzu `#1d4e89`, Other `#6b6256`. Fallback rotation: `#eb0a1e`, `#003478`, `#c99700`, `#111111`, `#1d4e89`, `#0b6b3a`. Default `--band` in CSS is `#ffe14a`.

## Fonts

- **UI face:** `'VCR OSD Mono', 'Courier New', monospace`. File: `reference/VCR_OSD_MONO_1.001.ttf` (from `public/VCR_OSD_MONO_1.001.ttf` at the tag). `@font-face` in `globals.css` sets `font-weight: normal`, `font-style: normal`, `font-display: swap`.
- `--font-display` and `--font-body` both point at that stack. Tailwind v4 `@theme inline` also sets `--font-sans` and `--font-mono` to the same stack, so utility classes stay on VCR OSD Mono.
- The root layout still loads Geist and Geist Mono from `next/font/google` and attaches `--font-geist-sans` / `--font-geist-mono` on `<body>`. Those variables are not what the visible UI uses. Reproduce the look with VCR OSD Mono, not Geist.
- License: the repo at the tag did not ship a license file with the font. The filename is the common 1.001 cut of VCR OSD Mono by Riciery Leal. Confirm the license before redistributing.

## Type scale

From `globals.css` unless noted.

| Role | Spec |
|---|---|
| Body (`body`) | 17px, line-height 1.5, `var(--font-body)`, color `--ink` |
| Page title (`.page-header h1`, `.display`) | `clamp(1.7rem, 4vw, 3rem)`, line-height 1.15, letter-spacing 0.04em, uppercase, weight 400, display face |
| Browse title (`.find-header`) | `clamp(1.7rem, 4vw, 2.4rem)`, letter-spacing 0.06em, uppercase, weight 400 |
| Lede (`.lede`) | 1.2rem, line-height 1.5, max-width `--measure` (68ch) |
| Prose (`.prose`) | 1.0625rem, line-height 1.65 |
| Section heading (`.section-heading`) | 15px, uppercase, letter-spacing 0.08em, color `--accent`, 1px `--line` border-bottom, padding-bottom `--space-2` |
| Kicker (`.kicker`) | 12px, uppercase, letter-spacing 0.16em, color `--accent` |
| Button / chip / nav (`.btn`, `.chip`, `.site-nav a`) | 13px, uppercase, letter-spacing 0.08em, display face |
| Card title (`.card-title`) | 15px, line-height 1.3 (not forced uppercase in CSS) |
| Card label / meta / glance `dt` | 11px, uppercase, letter-spacing 0.1em–0.14em, color `--accent` |
| Footer / deck status | 12px, uppercase, letter-spacing 0.12em, color `--muted` |
| Site mark | 14px (12px below 520px), uppercase, letter-spacing 0.12em (0.08em below 520px) |
| Boot title | `clamp(40px, 8vw, 84px)`, letter-spacing 0.08em, line-height 0.95, chromatic text-shadow |
| Focus | `:focus { outline: none }` and `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px }`. Accent-filled controls use `outline-color: #fff`. Search fields in `find.css` use `outline: 2px solid #ffe14a; outline-offset: 2px`. |

## Spacing, measure, layout

| Token | Value |
|---|---|
| `--space-1` … `--space-9` | 4, 8, 12, 16, 24, 32, 48, 64, 96px |
| `--measure` | 68ch |
| `--page` | 1120px |
| `--header` | 64px (used as `scroll-padding-top: calc(var(--header) + var(--space-4))`) |

`.wrap` is `width: min(var(--page), calc(100% - 32px))`, centered, padding `--space-6` 0 `--space-8`. At `min-width: 800px` the side inset becomes 64px. `.wrap.narrow` is `min(720px, calc(100% - 32px))`. `.screen` is `min-height: calc(100vh - 120px)` on `--osd`.

Breakpoints actually used: 520px, 640px (tapes), 768px (logo row), 799/800px (browse filters and most grids). At 800px+: card grid goes 3 columns, glance 4 columns, spec lists become 200px / 1fr, engine panels 2 columns, gallery 3 columns, quiz choices 2 columns.

## Borders, radii, shadows

- Default control radius is **2px**. Cassette shells are 8px with a 4px window.
- Default control border is 1px `rgba(255, 255, 255, 0.45)` or `var(--line)` / `var(--line-strong)`.
- The sticky header has `border: 0` and `box-shadow: none`. The footer is a 1px `--line` on top.
- Cards: 1px `--line`, hover border `--accent`, no drop shadow.
- Cassette hover: `filter: drop-shadow(0 16px 12px rgba(0, 0, 0, 0.45))` plus `translateY(-18px)`.
- Cassette shell shadow: `inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 8px 0 #050505`.
- Tape deck bar: `box-shadow: 0 10px 18px rgba(0, 0, 0, 0.35)`.
- Hero caption fades with `linear-gradient(transparent, rgba(0, 8, 30, 0.78))`.
- Lightbox: `background: rgba(0, 6, 28, 0.94)`.
- Game still right/wrong: `box-shadow: inset 0 0 0 4px var(--ok)` or `var(--bad)`.

There is almost no large ambient page shadow. Depth comes from inset wells, hairlines, and the yellow accent.

## CRT, scanline, noise, and glow

These are concentrated on the boot overlay and the home logo row, not on every page.

**Boot (`vhs-hero.css` + `VhsBoot.tsx`):**

- Full-viewport `.boot-overlay` at z-index 40, background `#0026b0`, cursor pointer.
- Phases, timed in `VhsBoot.tsx`: `static` (0ms) → `lock` (350ms) → `title` (700ms) → `out` (1700ms) → done (2100ms). Click, Skip, Escape, Enter, or Space ends early.
- **Noise:** a 160×90 canvas, grayscale pixels, alpha 170 or 0, redrawn about every 50ms, CSS class `.boot-noise` at opacity 0.72 / 0.28 / 0.14 by phase, `mix-blend-mode: screen`.
- **Color bars:** five vertical spans, animated out with `boot-bars-out` (0.3s linear, 0.3s delay) to `translateX(-105%)`.
- **Roll bar:** 22% tall white sheen, `boot-roll` 0.14s steps(2) infinite, hidden after lock.
- **Scanlines:** `.boot-scan` is `repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.18) 0px, rgba(0, 0, 0, 0.18) 1px, transparent 2px, transparent 4px)`.
- **Vignette:** radial ellipse plus `inset 0 0 90px rgba(0, 10, 60, 0.45)`.
- OSD chrome: yellow `PLAY` + white `SP` at top left, blinking `TRACKING` during `static` (`boot-blink` 0.18s steps), title block with chromatic shadow and `boot-hit` step jitter, yellow timecode `00:mm:ss` at bottom left, Skip at bottom right (yellow 1px border on `rgba(0, 0, 0, 0.72)`; hover fills yellow with `#001166` text).
- Session: `src/lib/vhsSession.ts` key `cp-vhs-boot`. If `hasSeenBoot()` or `prefersReducedMotion()`, HomeScreen skips the overlay and still calls `markBootSeen()`.

**Home logos (`home-game.css`):**

- Logos use a slightly crushed, blurred look: `contrast(150%) brightness(0.9) saturate(0.8) blur(0.5px)` plus `image-rendering: pixelated`, and loop `vhs-float` (4s, 3px rise) with `vhs-logo-glitch` (3s, tiny hue and blur shifts).
- Hover switches to `vhs-glitch` (0.8s, 1px horizontal jitter, heavier contrast) and a `drop-shadow(0 0 4px rgba(255, 255, 255, 0.4))`.
- `@media (prefers-reduced-motion: reduce)` in `globals.css` crushes animation and transition durations to 0.01ms site-wide. `home-game.css` has its own reduce block as well.

**Game flash:** answering adds `.is-motion` and plays `vhs-flash` (a short horizontal jolt with a contrast bump).

There is no persistent full-page scanline overlay on catalog pages after boot.

## Motion and sound

**Click sound.** `reference/vhsClick.ts.txt` exports `createVhsClick()`. After a user gesture, `arm()` opens an `AudioContext`. `blip()` plays a 50ms square-wave tick: frequency 160Hz ramping to 70Hz, gain 0.03 ramping to 0.0001. Toggle styles for `.vhs-click-toggle` exist in both `globals.css` and `vhs-hero.css`. On this tag, nothing imports `createVhsClick` and no component renders `.vhs-click-toggle`. Keep the helper and styles if you want the tick; it is not wired on the shipped home page.

**Other motion:** tape reels use `boot-spin` (360deg in 0.8s) on hover/focus; home slideshow is a still every four seconds (see `HomeScreen.tsx`); reduced-motion users get the first-visit boot skipped.

## Component recipes

### Header and footer

`SiteHeader` is sticky, `--osd` background, padding 10px 16px (12px inline below 520px, 24px at 800px+). Left: `.site-mark` with `truck-icon.png` at 32px (24px below 520px) and the words “Compact Pickup” in uppercase display face, no border or fill. Right: `.site-nav` links styled like buttons. The current section uses `aria-current="page"` and fills `--accent` with `--accent-ink`. On `/game` the header is only an “Exit” `.btn` (`is-game`), and the footer is omitted.

`SiteFooter`: top hairline, “Field guide” on the left, a yellow `jakedcl.com` link on the right, 12px uppercase muted text.

A skip link (`.skip`) sits above the header: accent fill, accent-ink text, uppercase, hidden until focus.

### Buttons, chips, filters

`.btn` and `.chip` share the recipe: min 44×44, 1px translucent white border, 2px radius, `rgba(255, 255, 255, 0.18)` fill, 10px 14px padding, 13px uppercase tracking 0.08em, pointer cursor. Hover brightens; active inverts to a dark fill. Disabled opacity 0.45.

`.btn-accent` and `.chip.is-on` are solid `--accent` / `--accent-ink`, hover `#fff3a3`, active `#e6c200`.

Browse filters (`.find-chip`) use the same language, but the selected chip is `#ffe14a` on `#001166` (not `--accent-ink`). Group legends are 12px yellow uppercase, tracking 0.16em. The mobile “Filters” / “Done” launches are solid yellow, full width, hidden at 800px+ where filters sit in a side column.

`.find-text-button` (Clear, Retry) is the ghost button recipe.

### Search

Home: `.home-find` is `min(720px, calc(100% - 32px))`. Label is 13px uppercase muted. The field is min-height 48px, 1px `--accent` border, 2px radius, `rgba(0, 0, 0, 0.45)` fill, 16px text (native size, to avoid iOS zoom). A ghost “Search” `.btn` sits beside the field. “Scan a truck” under it is a full-width `.btn-accent`. Suggestions use `.find-suggest` / `.find-hit` from `find.css`.

Browse: `.find-search input` is the same yellow-border dark field, often full width, with a yellow Filters button on small screens.

Global: `SiteSearch` is mounted in the site layout with no visible header button. Press `/` (or dispatch `cp-open-search`) to open a `.find-dialog` over `.find-dialog-backdrop`. On `/browse`, `/` focuses `#truck-search` instead. The dialog is disabled on `/game`.

### Cards and stills

`.card-grid` is 2 columns (3 at 800px+), gap `--space-3` (`--space-4` on desktop). `.card` is a column of a 4:3 `.card-still` (`--osd-deep`) and `.card-copy` (12px padding, 4px gap). Title 15px; maker/meta is the 11px yellow uppercase label. Hover turns the border accent. Empty stills say so in 11px muted uppercase.

Truck “glance” and spec tables are 1px-gap grids on a `--line` background so the cells (`rgba(0, 12, 48, 0.45)`, 12px 14px padding) look inset. Labels yellow uppercase; values 15px.

### Tape shelf (available, not mounted on home at this tag)

`TapeShelf` renders a horizontal, snap-scrolling row of cassette links, heading “Select a tape”, hint “Arrows or swipe”. Each `.tape` is 138×214px (116×184px below 640px), slightly tilted (`--tilt` ± about 0.6–0.7deg). Anatomy: dark shell, window with two reels, paper sticker, color `--band` at the top, logo or two-letter initials, model name, a small “SP” mark, and a 16px deck bar under the row. Hover lifts and untilts; reels spin. Arrow keys move focus. Ghost placeholders blink while loading.

### Page header

`PageHeader`: optional yellow `.kicker`, then `.page-header h1`, then optional `.lede`. Used on timeline, 404 (`TapeBlank`: kicker “404”, title “This tape is blank”, lede “That page is not in the catalog.”, accent Home button), and similar catalog pages.

### Progress and scan

`VhsProgressBar`: 12px uppercase muted label and a 10px track (`1px var(--line)`, `rgba(0, 0, 0, 0.55)` fill, faint orange inset). The fill is `linear-gradient(90deg, rgba(255, 140, 0, 0.55), var(--accent))`. Scan preview sits in `--osd-deep` with a `--line` border. Demo animations (`demo-sweep`, `demo-box-in`, `demo-grid`, `demo-tick`, `demo-fill`) live in `demo.css`. Binder admin CSS (`binder.css`) reuses the same tokens on the private `/binder` screen.

### Game

`.game-page` is `min(860px, calc(100% - 32px))` with a HUD in 12px uppercase display face, a segmented progress bar (`--accent` done, `--ink` current), a 16:10 still, and stacked `.game-choice` rows (min-height from the shared button language; numbered keys). Right/wrong use `--ok` / `--bad` borders and tinted fills. At 800px+ choices can go two-up, depending on the stylesheet in play (`home-game.css` is the one the game page imports).

## Page layout patterns

Site chrome, from `site-layout.tsx.txt`: skip link, `SiteHeader`, `#content` wrapped in `SiteScanChrome`, `SiteFooter`, then `SiteSearch`. `home-game.css` is imported at the layout level.

- **Home:** `.screen.home-screen` → optional `VhsBoot` → `.home-live` (hidden with `.home-hold` / `inert` until boot finishes) → `.home-logos` → `.wrap.home-intro` lede → `.home-find` → `.home-scan` → `.home-reel` slideshow + “Make it a game” accent button.
- **Browse:** “Find a truck” header, yellow-border search, filters, then a card grid of catalog trucks.
- **Truck:** hero 16:10 still, kicker (maker · years), display title, lede, glance grid, prose, data panels, engines, related chips, sources.
- **Maker:** page header plus a list of that maker's trucks (`.card-grid` or `.maker-list` / `.link-list` patterns).
- **Timeline:** kicker “Catalog”, title “Timeline”, lede about stills in order, then decade headings and cards.
- **Game:** stripped chrome, one question at a time.
- **404 / missing catalog:** `TapeBlank` as above.

## Accessibility floor

- Text is `--ink` (`#f4f7ff`) on `--osd` (`#0033cc`), or `--accent-ink` (`#161300`) on `--accent` (`#ffe14a`). Do not put yellow text on yellow, or ink-blue text on the blue field.
- Hit targets are at least 44px tall. Skip link and `:focus-visible` outlines are required.
- Honor `prefers-reduced-motion` (global 0.01ms override; skip boot).
- Boot is a modal dialog with a labelled Skip control. Images use alt text from the CMS helpers. Quiz and progress bars expose `role` / `aria-valuenow` where the components already do.
