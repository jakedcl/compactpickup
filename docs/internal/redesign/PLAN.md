# Redesign plan

Goal: replace the old VHS-styled UI with a clean, informational catalog UI built on a real design system (tokens, components with variants). Direction: "Marketplace" (see `ref/d3-*`), with one bold accent borrowed from the "Bold" mockup (`ref/d5-bold-home-*`): large model name over the photo in the featured block on Home only. **Phase 7 (cleanup) removes leftover VHS code, legacy global CSS, and the VCR font; ESLint bans raw hex in components.**

Reference mockups in `ref/` are static HTML plus JPG screenshots (mobile 390px and desktop 1440px). They show intent, not code to copy. Fonts: Geist + Geist Mono (already a dependency). Mobile-first.

## Design tokens (from the Marketplace mockup)
- Color: white `#FFFFFF`, soft `#F6F6F7`, line `#E7E7EA`, text `#0B0B0C`, muted `#6B6B76`, blue `#2F5BFF`, blue-soft `#EEF2FF`, highlight `#FFF3B0`.
- Add tokens for: type scale, radius, elevation (shadow), motion durations, z-index, focus ring, breakpoints. All colors and sizes in components must come from tokens (no raw hex or one-off px in components).
- Tokens live in one file (`src/styles/tokens.css`) exposed through Tailwind v4 `@theme`.

## Components (`src/components/ui/`)
Button, IconButton, Chip, Badge, Card, Panel, Field/Input, SearchBox with suggestions, Select/Popover, BottomSheet, Tabs, Dialog, Table (striped spec table), Skeleton, Tooltip-free. Variants via typed props (cva-style, no new heavy dependency unless needed). Each has a short usage comment and is used by at least two screens.

## Principles
- Real data only; content stays in Sanity. No hardcoded fallback content.
- Slugs and URLs never change. Keep `generateStaticParams`, hourly ISR, canonical and OG metadata, sitemap.
- Do not touch scanner internals, `EMBED_PIPELINE`, `src/lib/clip/`, or binder logic. Restyle only.
- Accessibility: visible focus, 44px targets, contrast AA, reduced motion respected, skip link kept.
- Performance: no regression in Lighthouse; server-render where possible (truck page is currently fully client-rendered; move reading content to server components when safe).
- Small low-res photos must look intentional: fixed-ratio crop frames, blur placeholder, no full-bleed heroes except the Home featured block with a safe fallback.
- No new CI. Commits: no Co-authored-by or AI attribution lines. Squash-merge with an explicit message.

## Branching
Integration branch `redesign`. Each phase is its own PR into `redesign`. `redesign` becomes one PR to `main` at the end, reviewed and merged by the owner only.
To avoid class collisions during migration, new styles use the token layer plus CSS modules or Tailwind utilities; old global CSS is deleted only in the last phase.

## Phases
0. Safety net: Playwright smoke + screenshot tests for public routes (home, browse, a truck page, a maker page, timeline, 404, scan page loads) at 390px and 1440px; run against a production build; Lighthouse baseline numbers recorded in `docs/internal/redesign/BASELINE.md`. Do not add CI.
1. Foundation: tokens, Geist font wiring, ui primitives, a hidden `/styleguide` route (noindex) showing every component and variant, update AGENTS.md and README to the new look.
2. Shell: header, footer, global search (one shared SearchBox replacing the three search UIs), mobile nav.
3. Truck page: gallery + sticky summary card, striped spec table, engines, lineage/related, sources as a list, JSON-LD (Vehicle + BreadcrumbList).
4. Browse and Home: sticky filter bar, filter popovers with counts, mobile bottom sheet, result cards; Home search-first hero, featured block, decade entry points, maker grid with logos.
5. Maker, Timeline, 404, Game: rebuilt with the primitives. The game and home slideshow keep behaviour, new skin.
6. Scanner and binder: re-skin through tokens only.
7. Cleanup (this branch): delete VHS components, dead code (TapeShelf, vhsClick, tape CSS, VCR font, unused `model3d` query), legacy global CSS; rename `VhsProgressBar` → `ScanProgressBar`; add ESLint rule banning raw hex in `src/components`; final Lighthouse vs `BASELINE.md`; update AGENTS.md and README.

## Done means (each phase)
`npm run typecheck`, `npm run lint`, `npm run test:binder`, `npm run build` pass; Phase 0 tests pass; new screenshots attached to the PR for the screens touched; PR body describes what changed in plain words.
