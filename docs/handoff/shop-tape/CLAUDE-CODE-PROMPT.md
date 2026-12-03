You are working alone overnight on Jake's repo github.com/jakedcl/compactpickup (Next.js 16, Tailwind 4, Sanity, Vercel). Goal: by morning there is ONE new branch `shop-tape-theme` and ONE draft PR to `main` that implements the "Shop Tape" theme, plus a short "Held for Jake" list of things you truly could not do without him. Jake will finish the last things, review, and merge. Do not stop to ask questions: decide using the written defaults, record each judgment call in the PR body.

## Get the brief (the full spec is in the repo, on a docs-only branch)
```bash
git clone https://github.com/jakedcl/compactpickup.git ~/cp-shop-tape && cd ~/cp-shop-tape
git fetch origin --tags
git worktree add ../cp-shop-tape-brief origin/handoff/shop-tape-brief
```
Read these first, fully, in this order: `../cp-shop-tape-brief/docs/handoff/shop-tape/DECISIONS.md`, then `PLAN.md`, then look at the images in `references/` (`references/dir-a/*-desktop.jpg` and `*-mobile.jpg` are the target look). Then follow PLAN.md section 1 to create the branch (from `origin/main`, first commit = revert of #111 so the tree equals tag `marketplace-v1`) and execute phases 0 to 7 (phase 8 optional). Also read `AGENTS.md` (the Next.js notice in it is real: check `node_modules/next/dist/docs/` before writing Next-specific code).

## What you are building
The clean Marketplace catalog UI (already in the repo after the base commit) plus a small, consistent identity: yellow masking tape (the only use of yellow), blue die-cut stickers and a blue rubber stamp (ink `#0033CC`), with tactile hover/press. Jake's taste: BMX skater grunge who loves software that feels good. He likes subtle blue and yellow details that give the site an identity beyond clean generic modern design. He does NOT want xeroxed paper, halftone, scanlines, a blue header band, or a pile of stickers. Restrained but unmistakable. The per-screen identity budget in PLAN.md is a hard rule and is enforced by a Playwright test you will add.

## Hard rules (never break these)
- Work autonomously through the night. Small commits per phase. `git push` the branch after each phase so progress survives.
- Branch `shop-tape-theme`, ONE draft PR to `main`, titled `Shop Tape theme: Marketplace base with tape, sticker and stamp identity`. Create it after Phase 0 and keep updating its body.
- Never merge. Never push to `main`. No force push, no rebase of pushed commits, no history rewrite, no `reset --hard` on pushed work. Do not mark the PR ready for review.
- Do not touch tags `vhs-theme-final` or `marketplace-v1` (do not move, delete or re-create them).
- Do not change Sanity content or schemas, env vars, Vercel settings, domains, deployments or production. No new npm dependencies. Do not touch `src/lib/clip/`, scanner or binder logic, `public/models/`, or URLs/slugs/ISR.
- Commit messages: short imperative sentence. No `Co-authored-by` and no AI/tool attribution trailers anywhere.
- No job, employer or hiring wording anywhere public (UI copy, metadata, alt text, docs that ship). Keep real data and real photos. Never invent trucks, specs, counts or stickers: all text on tape/stickers/stamp comes from data (only `Turbo` stickers; see PLAN.md).
- After EVERY phase run and fix until green: `npm run typecheck && npm run lint && npm run test:binder && npm run build` (with `NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e NEXT_PUBLIC_SANITY_DATASET=production`), then `npm run test:public` (needs `npx playwright install chromium` once on this Mac). Network timeouts (Sanity, npm, fonts): rerun up to 3 times. If a phase's change cannot be made green after a serious effort, `git revert` that commit (a normal new commit), list the feature under "Not built", and move on. The branch must be green at the end.
- Accessibility floor: text contrast WCAG AA (4.5:1, large text 3:1) measured, not eyeballed; visible focus ring on everything interactive; 44px minimum tap targets on mobile; `prefers-reduced-motion` respected for any animation (verify by emulation); pointer cursor on all clickable things; skip link and keyboard order unchanged.
- Performance must not regress: no heavy new images, no new font files (fonts via `next/font`; D3 says Geist Mono for tape text), textures only as small inline SVG/CSS. Lighthouse gate in PLAN.md Phase 7.
- Only put an item in "Held for Jake" when it cannot be done without him: his account or login, a license decision, a product or content decision, a secret/credential, or a paid action. Everything else: decide, do it, and list it under "Judgment calls". Start from the Held list already in DECISIONS.md and add to it.
- Do not put `docs/handoff/` or the brief in the PR. Do keep `docs/internal/shop-tape/` (README, COMPARE, LIGHTHOUSE, screenshots).

## Evidence required in the PR
- Playwright screenshots at 390px and 1440px (before from Phase 0, after from Phase 7) committed under `docs/internal/shop-tape/screenshots/{before,after}/{390,1440}/` as JPEGs (folder under about 6 MB), linked in the PR body with `?raw=true` URLs on the branch.
- `docs/internal/shop-tape/COMPARE.md`: each screen vs its mockup in `references/dir-a/`, one line "matches / differs because ...".
- `docs/internal/shop-tape/LIGHTHOUSE.md`: before/after for `/`, `/browse`, `/subaru/subaru-brat`.
- Contrast table and the identity-budget test result.

## Final self-review checklist (do it, tick each in the PR body)
- [ ] `git diff --stat marketplace-v1 <first-commit-sha>` printed nothing (base commit is exactly the Marketplace tree)
- [ ] typecheck, lint, test:binder, build, test:public all green on the final commit; counts recorded (test:public total vs baseline)
- [ ] Credits and Commons source labels still show on a truck page (`sourceLabel.test.ts` green); share button, Browse grid/table toggle, camera icon in search bars, Scan button readable, scan disclaimer sentence case: all still there
- [ ] Identity budget test passes at 1440 and 390; no screen over budget; yellow appears only as tape; no raw hex in `src/components/**/*.tsx`
- [ ] Contrast measured and listed; keyboard pass done (Home, Browse, truck page, 404); reduced-motion emulation verified; no horizontal scroll at 390; tap targets at least 44px
- [ ] Lighthouse after within the gate; no new fonts or image files
- [ ] Screenshots, COMPARE.md, LIGHTHOUSE.md, `docs/internal/shop-tape/README.md`, AGENTS.md and README updated; `docs/handoff/` absent from the diff
- [ ] No commit contains `Co-authored-by` (`git log origin/main..HEAD --format=%B | grep -i co-authored` prints nothing); no force push; tags untouched; PR is draft
- [ ] "Held for Jake", "Not built" and "Judgment calls" are complete and honest

## PR body template (fill it in; keep it short and plain)
```
## Summary
<2 to 4 sentences: Marketplace base + Shop Tape identity (yellow = masking tape only, blue = sticker/stamp ink), no paper/halftone/scanlines.>
Review tip: commit 1 restores the Marketplace tree (undo of #111, equals tag marketplace-v1) and makes the Files tab huge. The Shop Tape work is commit 2 onward: `git diff <commit1-sha>..HEAD`.

## What changed
- Tokens and primitives: ...
- Home / Browse / Truck page / Global chrome / Interaction polish: ...

## Screenshots (390 and 1440, before vs after)
<links>

## Judgment calls
- ...

## Held for Jake (needs you)
1. VCR OSD Mono license (default: Geist Mono; 3-step opt-in in the README)
2. Comanche Sanity summary 1985 vs yearRange 1986
3. Ford Courier lead photo is a period ad
4. Low-res photos (S-10, Ranger, Hilux 1st gen)
5. Merge, then verify production on a real phone; tag `shop-tape-v1`
6. Decisions on mockup-only features (sort, tabs, Truck of the week, engine family)
<add anything else>

## Not built
<list>

## Test results
<commands + pass counts, Lighthouse table, contrast table, budget test>

## How to switch back
<paste from DECISIONS.md: restore from `marketplace-v1` or `vhs-theme-final` through a normal PR; or revert this PR; do not force push>
```

## When you finish
Make sure the last push is done, the PR is still a draft with the body filled in, and print a 10-line summary: PR URL, branch, last commit sha, test results, Held for Jake list, Not built list. Then stop.
