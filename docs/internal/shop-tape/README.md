# Shop Tape

The look of Compact Pickup: the clean Marketplace catalog UI (Geist, white cards, `ds-*` tokens) plus a small set of shop ephemera. No paper, halftone, scanlines or blue header band.

## Rules
- **Yellow is masking tape and nothing else.** Kicker above a heading, year tag on a card, active-filter chip, current-nav strip, two pins on a photo. Never a button, background, text or sticker.
- **Blue `#0033CC` is ink.** White-on-blue die-cut `Turbo` stickers and one rubber stamp. The interactive blue `#2F5BFF` (links, focus) is unchanged.
- **All text is data.** `src/lib/shopTape.ts` produces every string: `cardSticker()` (`Turbo` only, when an engine name or config says turbo), `tapeYears()`, `sourceStampText()`. Kicker counts come from the loaded catalog. No hand-written stickers, no `4WD` sticker (40 of 57 trucks).
- Only tape, pins, stickers, the stamp and the Home featured photo (-1deg) rotate, max 8deg, transform only.
- Textures are CSS and small inline SVG in `src/styles/shop-tape.css`. No image files, no new fonts.
- Tape text uses `--font-ds-tape` (Geist Mono). Never use it for paragraphs.
- Tape, stickers and stamps are not interactive; the only button is the active-filter chip, with a 44px hit area.
- Everything animated respects `prefers-reduced-motion`.

## Components (`src/components/ui/`, exported from `ds-index.ts`)
`TapeTag` (kicker, corner, chip, nav), `TapePins` (wraps a photo), `DataSticker`, `Stamp`. Each renders `data-identity="tape|pins|sticker|stamp"`. A stamp, sticker or year tag repeats information shown elsewhere, so it is `aria-hidden`. Every variant is on `/styleguide/shop-tape` (noindex).

## Identity budget (enforced by `tests/public-routes.spec.ts`, 390 and 1440)
Card tape and card stickers are **not capped**: every card shows a year tape when the truck has years and a blue Turbo sticker when its engine data says turbo (`CatalogTruckCard` decides per truck). The Browse test compares the counts with `/api/catalog`, so nothing is skipped. Everything else is capped (visible `[data-identity]` elements outside cards, after load):

| Screen | tape | pins | sticker | stamp | total max |
|---|---|---|---|---|---|
| Home | 2 (kicker, nav) | 1 | 0 | 0 | 3 |
| Browse | 2 (kicker, nav) + filter chips | 0 | 0 | 0 | 2 + chips |
| Truck page | 2 (kicker, nav) | 1 | 1 (Turbo, from data) | 1 (hidden below 640px) | 5 |
| Maker, timeline, game, scan, 404, error, styleguide | 2 | 0 | 0 | 0 | 2 |

First viewport (not counting cards): at most 4 at 1440x900, at most 3 at 390x844. If it feels like too much, the knob is `CatalogTruckCard`: stop passing the tape or sticker for some cards.

## How to add a sticker
Extend `cardSticker()` in `src/lib/shopTape.ts` with a new data rule and a unit test, then raise the budget table above and `BUDGETS` in the test on purpose. Do not pass a string typed in a component.

## VCR OSD Mono (not shipped)
The font has no license on record. To opt in after confirming one: copy `docs/archive/vhs-theme/reference/VCR_OSD_MONO_1.001.ttf` to `src/app/fonts/`, load it with `next/font/local` as `--font-vcr` in `src/app/layout.tsx`, and add the variable to `<body>`. `--font-ds-tape` already prefers `--font-vcr`. Avoid `·` and `▶` (the font lacks them).

## Switching back
Always through a normal PR on `main`, then verify the production deployment. Never move or delete the tags `vhs-theme-final` and `marketplace-v1`.
- To Marketplace: `git switch --no-track -c restore-marketplace origin/main && git ls-files -z | xargs -0 git rm -q -f && git checkout marketplace-v1 -- . && git diff --cached --stat marketplace-v1` (must print nothing) `&& git commit -m "Restore the Marketplace look (tag marketplace-v1)"`.
- To VHS: the same with `vhs-theme-final`.
- One-step undo of the Shop Tape PR: `git revert -m 1 <merge-sha>` (or `git revert <squash-sha>` if squashed) on a new branch.
