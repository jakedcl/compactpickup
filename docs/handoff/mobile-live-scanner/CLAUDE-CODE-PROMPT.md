You are working on Jake's repo github.com/jakedcl/compactpickup (Next.js 16, Tailwind 4, Sanity, Vercel). Goal: one new branch `feature/mobile-live-scanner` and one PR to `main`, ready for review, that makes the mobile `/scan` page feel like a bank check-deposit scanner: it immediately asks for camera permission and shows a live rear-camera preview in the existing 4:3 container, with a framing guide and a shutter. Desktop stays file-only. Do not merge. Do not stop to ask questions: use the defaults in the brief, decide anything else yourself, and record judgment calls in the PR body.

## Get the brief (docs-only branch; do not put it in your PR)
```bash
git clone https://github.com/jakedcl/compactpickup.git ~/cp-live-scanner && cd ~/cp-live-scanner
git fetch origin --tags
git worktree add ../cp-scanner-brief origin/handoff/mobile-live-scanner
git switch -c feature/mobile-live-scanner origin/main
```
Read, fully, in this order: `AGENTS.md` in the working tree (the Next.js notice is real: check `node_modules/next/dist/docs/` before writing Next-specific code), then `../cp-scanner-brief/docs/handoff/mobile-live-scanner/BUILD.md`. Follow BUILD.md. The live site and `origin/main` are already Shop Tape (`8fb31f5`, tag `shop-tape-v1`).

## What you are building
On a phone, opening `/scan` in Scan mode tries to start the rear camera inside the page right away. The live preview fills the 4:3 box, with a thin stamp-blue corner guide and a normal primary **Take photo** shutter. **Choose photo** stays. After a capture, the existing in-browser crop + fingerprint + `/api/scan` path runs unchanged. If the browser blocks auto-start (common on iPhone Safari after a page change), the box itself is "Tap to open camera". Permission denied or no camera: a short message, Try again when useful, and Choose photo. The old system camera app (`<input capture="environment">`) is a last resort only, when `getUserMedia` is unavailable. **Scan another** reopens the live camera. No auto-capture this pass. Start model prefetches (`prefetchDetector`, `prefetchSiglip`) when the camera opens, or while waiting for a tap, without blocking the preview.

Desktop is unchanged: Choose photo, drag-and-drop, paste, no webcam.

## Hard rules
- Branch `feature/mobile-live-scanner` from `origin/main`. Small commits, short imperative subjects. `git push -u origin feature/mobile-live-scanner` after meaningful commits so work survives.
- ONE PR to `main`, ready for review, **not merged**. Never push to `main`. No force push, no rebase of pushed commits, no history rewrite, no `reset --hard` on pushed work.
- Do not change Sanity, env vars, Vercel, domains, or production. Do not touch tags (`vhs-theme-final`, `marketplace-v1`, `shop-tape-v1`). Do not change `src/lib/clip/` behavior, `EMBED_PIPELINE`, `/api/scan`, or rate-limit code in `src/lib/binder/scan.ts` / `http.ts`.
- No new npm dependencies unless truly required; if you add one, say why in the PR body. You do not need a camera library.
- Commit messages: no `Co-authored-by` and no AI/tool attribution trailers.
- Do not add `docs/handoff/` or this brief to the PR. Do update `docs/scanner.md` in the feature branch.
- Shop Tape: yellow is masking tape only, never a button. No tape, stickers, or stamps on the viewfinder. Shutter is existing `Button variant="primary"`. Guide uses `--color-ds-stamp`. No xerox, scanlines, or blue header band. No raw hex in `src/components/**/*.{ts,tsx}`.
- Privacy stays the same: live frames and the captured still stay on the device during a scan; only the 768-number fingerprint is posted until the visitor says Yes on the consent island.

## Checks (run until green before you open or update the PR)
```bash
npm run typecheck
npm run lint
npm run test:binder
NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e NEXT_PUBLIC_SANITY_DATASET=production npm run build
```
Plus the Playwright tests you add (`npm run test:scanner` once you create that script). Install Chromium once if needed: `npx playwright install chromium`. Network timeouts (npm, fonts, Hugging Face): rerun up to 3 times.

**Port 3458 gotcha:** `test:public` / `playwright.config.public.ts` already bind **3458** (`reuseExistingServer: false`). `test:review-fit` uses **3457**. Put new live-camera Playwright tests on **3459**. If 3458 or 3459 is already taken, the run fails — do not reuse those public ports. `next start` serves the last `next build`; rebuild after code changes.

**Tailwind `@layer` gotcha:** in `src/app/globals.css`, `a { color: inherit }` must stay inside `@layer base`. An unlayered color rule on `a` or `button` hides primary-button text because Tailwind utilities lose. Do not introduce that bug in `scan.css`.

Existing CI (`.github/workflows/checks.yml`) runs typecheck, lint, `test:binder`, and build on pull requests. Playwright is local; still run it and paste results in the PR.

## Defaults (do not ask)
- Desktop: file / drop / paste only, no webcam.
- Auto-start the camera as soon as `/scan` is ready on mobile Scan mode; if the browser blocks it, the preview box is tap-to-start.
- Scan another reopens the live camera.
- No auto-capture this pass.
- Choose photo always available on mobile.
- System camera file input only when `getUserMedia` is unavailable.
- JPEG capture at the video's native `videoWidth` × `videoHeight`, quality `0.92`, then existing `pickFile(file, 'camera')`.
- `facingMode: { ideal: 'environment' }`, `audio: false`, `playsInline`, `muted`, `autoPlay`, `webkit-playsinline`. Stop all tracks on capture, unmount, `pagehide`, hidden tab, Demo, and a successful library pick.
- Keep `Permissions-Policy: camera=(self)` in `next.config.ts`.
- Held for Jake should only be things that truly need him (real-phone pass, merge). Everything else: decide and list under Judgment calls.

## PR body template
```
## Summary
<2–4 sentences: mobile /scan now opens an in-page live rear camera like a check scanner; desktop unchanged; existing crop/scan path unchanged.>

Preview: <Vercel preview URL>

## What changed
- ...

## Judgment calls
- ...

## Held for Jake
1. Real iPhone Safari and Android Chrome pass on the preview (checklist below)
2. Review and merge
<add only what truly needs him>

## Test results
<typecheck, lint, test:binder, build, test:scanner — commands and pass/fail>

## Real-phone checklist
- [ ] From Home/Browse camera icon: permission prompt (or tap-the-box, then prompt)
- [ ] After allow: live rear preview fills the box, stamp-blue corners, Take photo + Choose photo, no tape on the viewfinder
- [ ] Take photo: frame freezes, camera light off, crop then scan, result appears
- [ ] Scan another reopens the live camera (or tap-the-box then it does)
- [ ] Choose photo still works; Save photo only for live-camera shots
- [ ] Deny permission: short message, Try again, Choose photo, no stuck spinner
- [ ] Demo mode: camera off; Scan mode can start it again
- [ ] Leave /scan or background the tab: camera light off
- [ ] Desktop/laptop: no unexpected webcam prompt on /scan
```

## When you finish
Push the branch, open the PR ready for review (not draft, not merged), fill in the body, and print a short summary: PR URL, preview URL, branch, last commit sha, test results, Held for Jake. Then stop.
