# Decisions already made for Jake (Claude Code: do not ask, apply these)

If a case is not covered here or in PLAN.md, pick the more conservative option (smaller, more readable, fewer effects), write one line about it in the PR body under "Judgment calls", and keep going.

## Decided defaults

| # | Question | Default | Reason |
|---|---|---|---|
| D1 | Which design? | Direction A "Shop Tape" only | Jake's pick. B and C pieces are excluded except the optional Phase 8 photo caption |
| D2 | What does yellow mean? | Yellow = masking tape only (kicker, year tag, active filter, current-nav strip, photo pins). Never a button, background, text or sticker | One job keeps it subtle and reads as an identity, not decoration |
| D3 | VCR OSD Mono font? | Do NOT ship it. Tape, stamp and sticker text use Geist Mono (`--font-ds-tape` falls back to `--font-geist-mono`). Opt-in steps below | The repo never had a license for it (THEME.md says to confirm before redistributing). Geist is already shipped; zero new risk |
| D4 | Blue? | `#2F5BFF` stays for links/focus. `#0033CC` is the sticker and stamp ink only | Two blues with two jobs; `#0033CC` is the original VHS OSD blue, so the identity is inherited |
| D5 | How many stickers and tapes? | The per-screen budget table in PLAN.md section 2, enforced by a Playwright test | Mockup A can read as "Marketplace with stickers" if they pile up |
| D6 | Sticker text | Only `Turbo`, derived from engine data. No `4WD` sticker (40 of 57 trucks), no hand-written text | Real data only; never invent specs |
| D7 | Textures | CSS and small inline SVG only. No paper, halftone, scanlines, vignette | Jake: no xerox; also performance |
| D8 | Branch base | `origin/main` + a first commit that reverts #111 (tree == tag `marketplace-v1`) | See PLAN.md section 1 |
| D9 | Mockup-only UI (sort, tabs, week block, engine family, Sources button) | Not built | They need product decisions or new data |
| D10 | Rotation | Only tape, pins, stickers, stamp, and the Home featured photo (-1deg). Max 8deg | Keeps layout tidy and tactile |
| D11 | Tape on cards | Home only, `index % 3 === 0`, max 2. None on Browse | Rhythm without wallpaper |
| D12 | Comanche summary 1985 vs yearRange 1986 | Display whatever Sanity returns. Do not edit Sanity | Content edit is not Claude Code's job |
| D13 | Courier lead photo is a period ad with text | Leave as is (cards already crop with `object-cover`). Do not reorder photos | Photo order is a Sanity content decision |
| D14 | Soft 600 to 768 px photos (S-10 1st Gen, Ranger 1st Gen, Hilux 1st gen hero skipped earlier) | Keep the existing fixed-ratio crop frames and blur placeholders; do not upscale | Not a code fix |
| D15 | Optional OSD touch | Phase 8, white Geist Mono caption on the truck main photo only; skip if it takes more than about 25 lines | Jake wants "subtle", not B |
| D16 | Docs in the PR | Keep `docs/internal/shop-tape/` (README, COMPARE, LIGHTHOUSE, screenshots). Do NOT include `docs/handoff/` (the brief) | The brief lives on its own branch |
| D17 | Dependencies | No new npm dependencies | Performance and review size. If you truly need one, skip the feature and list it as Held |
| D18 | Tests | Keep all existing tests passing and untouched except to add the budget test and `shopTape` unit tests | |
| D19 | Draft PR vs ready | Draft. Never mark ready, never merge | Jake reviews |
| D20 | Production | Do not deploy, promote, alias or change Vercel/Sanity/env. The Vercel preview on the PR is fine | |

### How Jake opts into VCR OSD Mono later (D3)
Only after confirming the license. The font file is in the repo at `docs/archive/vhs-theme/reference/VCR_OSD_MONO_1.001.ttf` once this PR is merged (it is restored by the base commit).
1. `cp docs/archive/vhs-theme/reference/VCR_OSD_MONO_1.001.ttf src/app/fonts/VCR_OSD_MONO_1.001.ttf`
2. In `src/app/layout.tsx`: `import localFont from "next/font/local"; const vcr = localFont({ src: "./fonts/VCR_OSD_MONO_1.001.ttf", variable: "--font-vcr", display: "swap" });` and add `${vcr.variable}` to the `<body>` className.
3. Nothing else: `--font-ds-tape` already prefers `--font-vcr`. Avoid glyphs the font lacks (`·`, `▶`): they fall back to the system font.
The PR contains a screenshot of the truck page with this flip applied locally (not committed) so Jake can see it first.

## Held for Jake (Claude Code: list these in the PR body, do not act on them)
1. **VCR OSD Mono license** (D3). Decide, then do the 3 steps above.
2. **Comanche (MJ) Sanity summary says "1985 to 1992"; yearRange is 1986-1992.** Edit in Sanity (Jake, or whoever edits Sanity). Production date vs model year may make both defensible.
3. **Ford Courier lead photo is a period ad with text** ("Ford's Courier ... IS HERE!") and shows first on Browse when sorted oldest-first. Choose a different lead photo in Sanity, or keep.
4. **Low-res photos** (S-10 1st Gen 600 px, Ranger 1st Gen 768 px; Hilux 1st gen hero was skipped earlier): look soft at large sizes. Content task.
5. **Merge, then verify production.** Check the Vercel production deployment of the merge commit is `success` and eyeball the live site on a real phone (iOS Safari and Android Chrome were not tested by Claude Code).
6. **Mockup-only features** in the "Not built" list: decide if you want a sort control, truck-page tabs, "Truck of the week", or engine-family search. Each is a product decision.
7. **Tag after merge:** `git tag -a shop-tape-v1 -m "Shop Tape theme" <merge-sha> && git push origin shop-tape-v1`.

Claude Code adds to this list only when something truly cannot be done without Jake: his account or login, a license, a content or product decision, a secret or credential, or a paid action. Everything else it decides and records under "Judgment calls".

## Switch-back instructions (for the PR body and docs/internal/shop-tape/README.md)
Three looks are restorable by tag, no history rewrite, no force push. Always via a normal PR or commit on `main`, then verify the production deployment.
- To Marketplace (plain), tested: `git switch --no-track -c restore-marketplace origin/main && git ls-files -z | xargs -0 git rm -q -f && git checkout marketplace-v1 -- . && git diff --cached --stat marketplace-v1` (must print nothing) `&& git commit -m "Restore the Marketplace look (tag marketplace-v1)"`. Open a PR.
- To VHS: same with `vhs-theme-final` (`67005c9`). #111 did exactly that.
- Easiest for a one-step undo of the Shop Tape PR itself: `git revert -m 1 <merge-sha>` (or `git revert <squash-sha>` if squash-merged) on a new branch, then PR.
- Do not move or delete tags `vhs-theme-final`, `marketplace-v1`. After merge, add `shop-tape-v1`.
