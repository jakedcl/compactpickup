# Mobile live-camera scanner — build spec

Build this on branch `feature/mobile-live-scanner` from `origin/main` (`8fb31f5`, Shop Tape, tag `shop-tape-v1`). Jake approved this plan, including the defaults below. Decide remaining details yourself, list them in the PR body, and do not stop to ask.

This is a **mobile UI change only**. The scan brain (crop, fingerprint, `/api/scan`, rate limits, consent, Save photo) stays the same. You feed it a still `File` with source `'camera'`, the same way today's system-camera capture does.

## Defaults (already decided)

- **Desktop:** keep Choose photo, drag-and-drop, and paste. No webcam.
- **Mobile start:** try to open the rear camera as soon as `/scan` loads in Scan mode (`mode === 'own'`). If the browser blocks that (common on iPhone Safari after a page change), the preview box itself becomes the "tap to open camera" control.
- **Scan another:** reopens the live camera the same way.
- **No auto-capture** this pass (do not fire the shutter by yourself when a truck is framed).
- **Model preload:** start `prefetchDetector()` and `prefetchSiglip()` when the camera opens, or while the box is waiting for a tap. Do not block the preview on the download.
- **Shop Tape styling:** thin stamp-blue corner guide, existing primary shutter button, no tape tags or stickers on the viewfinder.
- **Choose photo** stays on mobile, always, including while the camera is live and in every fallback.
- **Permission denied / no camera:** short message, **Try again** (if a retry could help), and **Choose photo**.
- **System camera app** (`<input type="file" capture="environment">`): last resort only, when `getUserMedia` is unavailable (no API, insecure context, or no camera after trying). It is not the primary Take photo path anymore.

## Terms, plainly

- **Live camera / `getUserMedia`:** the browser's way to show the camera *inside the page*, like a bank check-deposit scanner, instead of leaving the site for the phone's camera app.
- **File input with `capture`:** what `/scan` does today. The phone takes over, then hands back a still photo.
- **The existing scan:** decode, D-FINE crop, SigLIP2 fingerprint, `POST /api/scan`. Do not change that path.

---

## 1. Current behavior (verified on `8fb31f5`)

### How you get to `/scan`

- Camera icon in search bars: `src/components/SearchScanLink.tsx` — a `Link` to `/scan`. Used in `HomeScreen.tsx`, `BrowseDeck.tsx`, and `GlobalSearch.tsx`.
- Also `Link href="/scan"` on the Home "Scan a truck" button, in `SiteHeader.tsx` (nav label "Scan"), and in `SiteFooter.tsx`.
- Leave these links as they are. Do not try to start the camera from the search icon; start it on `/scan`.

### The scan page

- Route: `src/app/(site)/scan/page.tsx` — server page, title "Scanner: Find that truck model", renders `ScannerSlot`.
- `src/app/(site)/scan/scanner-slot.tsx` — client wrapper. Dynamically imports `./scanner` with `ssr: false`. Remounts `<Scanner key={scanEpoch} />`.
- `src/app/(site)/scan/scanner.tsx` — the UI and flow. About 778 lines.
- `src/app/(site)/scan/use-mobile-device.ts` — `useMobileDevice()` returns `'unknown'` until after mount, then `'mobile'` or `'desktop'`. It uses `navigator.userAgentData.mobile` when present, else a coarse pointer plus `/iPhone|iPad|iPod|Android/i` or iPad-desktop UA (`MacIntel` + `maxTouchPoints > 1`).
- Styles: `src/app/(site)/scan/scan.css`. Idle preview is a 4:3 box (`.scan-preview`, `.scan-preview-empty`).
- Site chrome: `src/components/scan/SiteScanChrome.tsx` wraps the site in `ScanSessionProvider` + consent island. Do not change the consent flow.

On mobile today (`device === 'mobile'`, idle, `mode === 'own'`):

- Empty 4:3 box with "Take or choose a photo".
- **Take photo** clicks a hidden `<input type="file" accept="image/*" capture="environment">` (`cameraInputRef`). `onCameraChange` calls `pickFile(file, 'camera')`.
- **Choose photo** clicks a second hidden input without `capture` (`libraryInputRef`) and calls `pickFile(file, 'library')`.
- While `device === 'unknown'`, copy says "Preparing camera controls" and the buttons are hidden.

On desktop (`device === 'desktop'`): "Drop a photo here", one **Choose photo** input (`chooseInputRef`, source `'desktop'`), plus window drag-and-drop (`'drop'`) and paste (`'paste'`).

Demo mode (`ScanModeTabs`, `#demo`): sample photos, not the visitor's camera. Leave it working. Switching to Demo must stop any live stream.

### What happens after a file is chosen

`pickFile` in `scanner.tsx` sets the file, source, and phase `'preview'`, then a `useEffect` runs `preparePhotoCrop(blob, …)` from `src/lib/clip/browser.ts`. That decodes the image, fixes EXIF rotation, caps the long edge at 1600 px, and runs the D-FINE crop. The cropped canvas becomes the preview (`canvasPreviewUrl`, JPEG quality `0.92`). Then `shouldAutoScanAfterCrop` in `src/lib/scan/visitor-session.ts` is true, so `scanPhoto()` runs: `embedPrepared` (SigLIP2) then `POST /api/scan` with `{ embedding, pipeline: EMBED_PIPELINE }`. Progress bars: "Cropping the truck…" then "Scanning the truck…".

`shouldOfferSavePhoto(source)` in `src/lib/scan/visitor-save-photo.ts` is true only for `'camera'`. Keep that: live-camera stills must use source `'camera'`.

There is **no** `getUserMedia` / `MediaStream` / `<video>` usage in the app today.

### Models and prefetch (already exist)

- `prefetchDetector()` and `prefetchSiglip()` in `src/lib/clip/browser.ts`. Today they run in Demo mode while samples are visible, and SigLIP is prefetched after a crop is ready.
- First download is large: taught SigLIP2 ~63 MB (same origin under `/models/…`), D-FINE ~8 MB (Hugging Face), plus ONNX wasm. Cached afterwards.
- Do not change model files, `EMBED_PIPELINE`, or crop constants.

### Rate limits (do not touch)

In `src/lib/binder/scan.ts`, applied by `src/lib/binder/scan-http.ts` on `POST /api/scan` and submit:

- Per client (hashed IP via `scannerClientIp` → `clientIp` in `src/lib/binder/http.ts`): 20 / 10 min, 40 / hour, 100 / day.
- Site: 2,000 scans / day. Submit: 8 / day per client, 200 / day site.
- `clientIp` trusts `x-vercel-forwarded-for` / `x-real-ip`, never the leftmost `X-Forwarded-For`.

### Camera permission header (already set)

`next.config.ts` `headers()` already sends `Permissions-Policy: camera=(self), microphone=(), geolocation=()` on `/:path*`. **Keep this.** Do not request microphone. Do not tighten `camera` so this origin cannot use it. Confirm the header is still present after your change.

### Shop Tape rules that apply here

`docs/internal/shop-tape/README.md`:

- Yellow (`--color-ds-tape`) is masking tape only. Never a button, background, text, or sticker.
- Blue `#0033CC` (`--color-ds-stamp`) is stamp/sticker ink. Interactive blue `#2F5BFF` is links/focus (`--color-ds-accent`).
- `/scan` identity budget: 2 tape, 0 sticker, 0 stamp. Do not add tape, stickers, or stamps to the viewfinder.
- ESLint bans raw hex in `src/components/**/*.{ts,tsx}`. Tokens or CSS variables only. Raw hex is allowed in `.css` files.
- The existing **Take photo** button is `Button variant="primary"` from `@/components/ui/ds-index` (ink background, white text, `dsTouchMin` = `min-h-11 min-w-11`, 44px). Use that for the shutter. Do not invent a yellow or stamp-blue shutter, and do not restyle `Button` globally.

### Tailwind `@layer` gotcha (Shop Tape)

In `src/app/globals.css`, `a { color: inherit }` is inside `@layer base` on purpose. The comment says unlayered, that rule hid button/link text (Tailwind color utilities such as `!text-ds-surface` on primary buttons lost). If you add unlayered color rules for `a`, `button`, or the shutter in `scan.css` or `globals.css`, the same bug comes back. Put base element colors in `@layer base`, or use token utilities / existing `Button` classes.

### Privacy (unchanged)

During a scan, the photo never leaves the device. Only the 768-number fingerprint is posted. A photo is uploaded only if the visitor later says **Yes** on the consent island. Live frames must follow the same rule: they stay in memory on the device, and only the captured still can later be offered for consent.

---

## 2. Target flow (mobile, Scan mode)

1. Visitor taps Scan (camera icon, "Scan a truck", nav, or later **Scan another** / **Take photo** / the preview box).
2. They are on `/scan` with `mode === 'own'`. After `useMobileDevice()` resolves to `'mobile'`, the 4:3 `.scan-preview` box is the scanner container.
3. Immediately call `navigator.mediaDevices.getUserMedia` (see constraints below). Show a brief "Requesting camera…" or keep the empty box quiet while the prompt is up.
4. On success: attach the stream to a `<video>` that **fills the box**, show the framing-guide overlay, a **shutter** button (`Button variant="primary"`), and **Choose photo** (`Button variant="secondary"`). Start `prefetchDetector()` and `prefetchSiglip()` in parallel. Do not wait for the models.
5. Visitor taps the shutter: freeze the frame (pause the video or show the captured still in the same box), **stop all tracks**, turn the still into a JPEG `File`, and call the existing `pickFile(file, 'camera')`. From here the current auto-crop + auto-scan path runs unchanged, including Save photo, results, Wrong / Not sure, and the consent island.
6. **Scan another** already calls `goToFreshScan()` in `ScanSessionProvider` (clears the session, runs the registered reset, increments `scanEpoch`, which remounts `Scanner`). After remount, start the live camera again the same way as step 3. If the remount loses the user-gesture, fall back to tap-the-box.
7. Switching to Demo, leaving `/scan`, capturing, or unmounting must stop the stream so the camera light turns off.

If auto-start fails because of a missing user gesture or a security/policy error that a tap can fix, go to **blocked**: the preview box is a single large control, "Tap to open camera", plus Choose photo. One tap calls `getUserMedia` in that click handler.

Desktop behavior does not change.

---

## 3. State machine

Keep this explicit in code (a small pure helper is best, so you can unit-test it). Suggested states for the live-camera controller (mobile + `mode === 'own'` + no file yet):

| State | Meaning | UI |
|---|---|---|
| `idle` | Device still `'unknown'`, or not starting yet | Today's "Preparing camera controls" if unknown; otherwise move on quickly |
| `requesting` | `getUserMedia` in flight | Box stays, no second permission button |
| `live` | Stream playing | Video + guide + shutter + Choose photo |
| `blocked` | Auto-start failed; a user tap can retry | Box is the tap target: "Tap to open camera" + Choose photo |
| `denied` | `NotAllowedError` (permission refused or dismissed) | Short message, **Try again**, **Choose photo**. No live video |
| `no-camera` | No `getUserMedia`, insecure context, or `NotFoundError` | Short message, **Choose photo**, and last-resort `capture` file input |
| `error` | `NotReadableError`, `OverconstrainedError`, or unexpected failure | Short message, **Try again**, **Choose photo** |
| `captured` | Still taken; stream stopped; existing scanner owns the rest | Today's crop / scan / results UI. Camera off |

Transitions:

- Mount on mobile + own + no file → `requesting` (auto-start).
- Auto-start success → `live`.
- Auto-start fails with a gesture/security problem → `blocked`.
- `NotAllowedError` → `denied`.
- No API / insecure / `NotFoundError` → `no-camera`.
- Other getUserMedia failure → `error`.
- From `blocked` / `denied` / `error`, Try again or tap-the-box → `requesting`.
- From `live`, shutter → stop tracks → hand `File` to `pickFile(..., 'camera')` → `captured` (then today's crop/scan/result).
- From `live` or `requesting`, Choose photo: if the visitor picks a library file, stop tracks and `pickFile(..., 'library')`. If they cancel the picker, stay `live` (or return to `requesting`/`blocked` as appropriate).
- Demo mode, unmount, route change, `scanEpoch` remount cleanup → stop tracks.
- After results, **Scan another** remounts → start again at `requesting`.

Desktop never enters these states.

---

## 4. `getUserMedia` details (do these)

Call only in a secure context (`window.isSecureContext`). Production is HTTPS; `localhost` is fine; plain HTTP is not — treat that as `no-camera`.

```ts
navigator.mediaDevices.getUserMedia({
  audio: false,
  video: {
    facingMode: { ideal: 'environment' },
    width: { ideal: 1920 },
    height: { ideal: 1080 },
  },
})
```

Use `ideal`, not `exact`, so a device without a rear camera can still open a front one.

`<video>` element:

- `autoPlay`, `muted`, `playsInline` (React `playsInline={true}`).
- Also set the `playsinline` and `webkit-playsinline` attributes for older iOS Safari.
- `srcObject = stream`. Call `video.play()` after setting it, and swallow the play promise if needed.
- CSS: fill the 4:3 box (`object-fit: cover`, video and guide `position: absolute; inset: 0`). The live view should feel like a scanner, not a letterboxed still.
- `aria-label="Live camera preview"` on the video (or a labeled region around it). The framing guide is decorative (`aria-hidden`).

**Stop the camera** (every track's `stop()`, then drop `srcObject`) on all of:

- shutter capture
- component unmount
- `pagehide`
- `document.visibilitychange` when the document is hidden (camera light off). If the UI is still in `live` when the page is visible again, try to resume; if resume fails, go to `blocked` (tap to start). Do not leave the torch on in the background.
- switching to Demo
- a successful Choose photo / library pick
- `goToFreshScan` / remount cleanup

**iOS Safari quirks**

- `getUserMedia` often requires a user gesture. A click on a `Link` to `/scan`, then hydration, then a `useEffect` after `useMobileDevice()` resolves, is frequently *not* still a gesture. That is why auto-start may fail and the box must be tappable.
- `playsInline` + `muted` + `webkit-playsinline` or the video goes fullscreen / does not play.
- HTTPS (or localhost) only.
- The Permissions API for camera is unreliable here; do not depend on it. Handle the `getUserMedia` rejection.
- `Scanner` is loaded with `ssr: false` and device starts as `'unknown'`. Do not call `getUserMedia` until `device === 'mobile'` and `mode === 'own'`.

**Android Chrome:** usually allows auto-start after navigation, but still handle deny, no camera, and track cleanup. Test with the fake-device Playwright flags, then Jake will check a real phone.

Do not start the camera when `mode === 'demo'` or `device === 'desktop'`.

---

## 5. Capture → existing pipeline (do not change the pipeline)

On shutter press, while the `<video>` still has a current frame:

1. Draw `video` onto a canvas at `video.videoWidth` × `video.videoHeight`. Do not upscale. If the metadata is not ready (`videoWidth === 0`), wait for `loadeddata` / `loadedmetadata` or skip the click until it is ready.
2. `canvas.toBlob(..., 'image/jpeg', 0.92)` — same quality already used by `canvasPreviewUrl` in `scanner.tsx`.
3. Build `new File([blob], 'scan.jpg', { type: 'image/jpeg' })`.
4. Stop the stream, then `pickFile(file, 'camera')`.

That is the whole integration. `pickFile` already validates with `isImageFile`, runs `preparePhotoCrop` (EXIF + 1600 px cap + D-FINE), auto-scans with `embedPrepared`, and posts to `/api/scan`. Canvas frames are already upright, so EXIF rotation is a no-op, which is fine.

Do not send the live video or the still to the server yourself. Do not add a new API route. Do not change `src/lib/clip/*` behavior, `EMBED_PIPELINE`, `/api/scan`, or rate-limit code.

---

## 6. Files to change

Keep the PR small.

| File | What to do |
|---|---|
| **New** `src/app/(site)/scan/live-camera.tsx` (or `src/components/scan/LiveCamera.tsx`) | Stream, permission, `<video>`, guide overlay, shutter hook, track cleanup. Keep it focused. |
| **New** `src/lib/scan/live-camera-state.ts` (name flexible) | Pure state transitions + maybe error mapping (`NotAllowedError` → `denied`, etc.) so `test:binder` can cover them. |
| **New** `src/lib/scan/live-camera-state.test.ts` | Unit tests for the state machine and error mapping. Must be picked up by existing `npm run test:binder` (it already includes `src/lib/scan/*.test.ts`). |
| `src/app/(site)/scan/scanner.tsx` | On mobile + own + idle: render the live-camera UI instead of the old primary Take photo → `capture` input path. Wire shutter to `pickFile(..., 'camera')`, Choose photo to the existing library input, fallbacks as specified. Keep desktop, demo, drop/paste, results, correction, and consent handoff as they are. Stop the stream when leaving idle-live. |
| `src/app/(site)/scan/scan.css` | Video fill, framing-guide corners, blocked/denied layout. Use tokens (`--color-ds-stamp` for the guide). No xerox, scanlines, or blue header band. Watch the `@layer` gotcha. |
| `src/app/(site)/scan/use-mobile-device.ts` | Touch only if a small helper is truly needed. Do not loosen desktop detection so a desktop browser suddenly auto-starts a webcam. |
| `docs/scanner.md` | Update the end-to-end / visitor flow: on a phone, `/scan` opens an in-page live camera (with fallbacks), then the existing crop + scan. Keep the architecture sections accurate. |
| **New** `tests/scan-live-camera.spec.ts` | Playwright, Chromium only. See test plan. |
| **New** `playwright.config.scanner.ts` | Own config on **port 3459** (see port gotcha). |
| `package.json` | Add a `test:scanner` script that builds with the Sanity public env (same as `test:public`) then runs this Playwright config. Do not break existing scripts. |

**Leave alone unless a tiny typo-level need appears:** `src/lib/clip/*`, `src/lib/binder/scan.ts`, `scan-http.ts`, `http.ts`, `/api/scan`, `SearchScanLink.tsx`, consent / Save photo logic, tokens, `Button`, Sanity, env, Vercel, `next.config.ts` headers (except to keep `camera=(self)`).

Do **not** add `docs/handoff/` to this feature PR.

---

## 7. Shop Tape styling for the viewfinder

- Container: reuse `.scan-preview` (4:3, `border-radius` `--radius-ds-md`, `border` `--color-ds-line`, background `--color-ds-surface-soft`).
- Framing guide: four L-shaped corners, thin, color `var(--color-ds-stamp)` (`#0033CC`). Inset enough to suggest "frame the truck," like a check-deposit guide. Static. `pointer-events: none`, `aria-hidden`. No pulsing REC dot, no scanlines, no VHS chrome, no xerox, no yellow tape, no Turbo sticker, no rubber stamp on the video.
- Shutter: existing `Button variant="primary"` , `fullWidth`, label **Take photo** (or **Capture** if you have a strong reason — default to **Take photo**). 44px min height is already built in.
- Choose photo: existing `Button variant="secondary"` , `fullWidth`.
- Denied / blocked / no-camera copy: `text-ds-body` / `--color-ds-ink` or `--color-ds-muted`, sentence case, short. Keep the idle intro (`SCAN_IDLE_INTRO_COPY` via `displayStoredAllCaps`) under the controls when there is no photo yet, if it still fits without crowding the camera.
- `prefers-reduced-motion`: no extra animation on the guide or shutter. If you add a brief freeze flash, disable it when reduced motion is set.

---

## 8. Accessibility

- Every control is a real `<button>` or labeled file input, not a clickable `div` without a role.
- 44px minimum tap targets (`dsTouchMin` / existing `Button` sizes). The whole preview box in `blocked` counts as the target; make sure its hit area is large.
- Visible focus ring: use existing `Button` / `dsFocusRing`. The tappable box needs a visible focus style too.
- Labels: "Live camera preview", "Take photo", "Choose photo", "Try again", "Tap to open camera".
- When the permission prompt is up or a status message appears, use `role="status"` where it helps, consistent with existing `.scan-status`.
- Keyboard: shutter and Choose photo are reachable and activatable. Do not trap focus inside the video.
- Pointer cursor on clickable things (global `globals.css` already covers buttons and links; include the tappable box).
- Do not auto-start camera on desktop. Do not auto-play sound (`muted`, `audio: false`).

---

## 9. Gotchas

**Port 3458.** `npm run test:public` builds the app, then Playwright's `playwright.config.public.ts` starts `next start` on **port 3458** with `reuseExistingServer: false`. If anything is already bound to 3458 (a leftover `next start`, Lighthouse, or another Playwright run), that suite fails. `test:review-fit` uses **3457**. Put the new live-camera Playwright tests on **3459** in `playwright.config.scanner.ts`, with `reuseExistingServer: false` and a `webServer` that runs `npm run start -- --port 3459` after a build. Do not hijack 3458. `next start` serves the last `next build` output: if you change code and run Playwright without rebuilding, you are testing a stale build. The `test:scanner` script must build first, with `NEXT_PUBLIC_SANITY_PROJECT_ID=xbw6uf6e NEXT_PUBLIC_SANITY_DATASET=production`.

**Tailwind `@layer`.** See above. Do not add unlayered element color rules that fight `Button` utilities.

**Next.js 16.** Read the relevant page in `node_modules/next/dist/docs/` before writing Next-specific code (AGENTS.md). `Scanner` stays a client component, still dynamically imported with `ssr: false`.

**No new npm dependencies** unless something is truly impossible without one. If you add one, say why in the PR body. You do not need a camera library; `getUserMedia` is enough.

**Commits.** Short imperative subject lines. No `Co-authored-by`, no AI/tool attribution trailers.

---

## 10. Acceptance criteria

- On a phone-sized mobile UA, opening `/scan` in Scan mode tries to start the rear camera in the 4:3 box and shows a live preview + framing guide + Take photo + Choose photo when permission is granted.
- If auto-start is blocked, the box says "Tap to open camera" and a tap starts the camera (permission prompt included).
- Shutter freezes a frame, turns the camera off, and runs the existing crop + scan. Results, Save photo (camera only), Wrong / Not sure, Scan another, and consent behave as they do today. Scan another returns to the live camera path.
- Choose photo still picks from the library (source `'library'`, no Save photo).
- Permission denied: short message, Try again, Choose photo. No stuck spinner, camera off.
- No camera / no API / HTTP: short message, Choose photo, last-resort `capture` input only in this case.
- Desktop unchanged: Choose photo, drop, paste, no auto webcam.
- Demo mode unchanged; entering it stops the live stream.
- Leaving the page, hiding the tab, capturing, or remounting stops all tracks.
- Models begin loading when the camera opens (or while waiting for a tap), without blocking the preview.
- `Permissions-Policy` still allows `camera=(self)`.
- No changes to rate limits, clip pipeline, or what is sent to `/api/scan`.
- Shop Tape: no yellow shutter, no tape/stickers/stamps on the viewfinder, stamp-blue corner guide only, identity budget not exceeded.
- typecheck, lint, test:binder, build, and the new Playwright tests are green.
- `docs/scanner.md` describes the new mobile entry path.

---

## 11. Test plan

### Unit (`npm run test:binder`)

Cover the pure state machine: auto-start success → `live`; gesture failure → `blocked`; `NotAllowedError` → `denied`; `NotFoundError` / missing API / insecure → `no-camera`; other errors → `error`; retry from denied/blocked/error → `requesting`; capture → stream-stop obligation (if you model it); desktop never starts.

### Playwright (Chromium only)

New `tests/scan-live-camera.spec.ts` + `playwright.config.scanner.ts` on port 3459.

Launch Chromium with:

```
--use-fake-device-for-media-stream
--use-fake-ui-for-media-stream
```

Use a **mobile** project (`isMobile: true`, `hasTouch: true`, and an iPhone or Android user agent) so `useMobileDevice()` returns `'mobile'`. `playwright.config.ts` / public tests already use `/usr/bin/google-chrome` when it exists, else Playwright's Chromium; `npx playwright install chromium` if needed.

Cases:

1. **Happy path (fake camera, auto-accept):** visit `/scan`, wait for a `<video>` with a stream (or the live container + shutter). Assert Take photo and Choose photo are visible. You do **not** need to complete a real SigLIP scan (models may be missing in CI/local). Do not click shutter unless you also assert only that the stream stops or the crop UI appears; do not depend on `/api/scan` or model files being present.
2. **Denied permission:** in a separate test, stub `navigator.mediaDevices.getUserMedia` to reject with `NotAllowedError` (more reliable than fighting `--use-fake-ui-for-media-stream` auto-accept). Visit `/scan` as mobile. Assert the short denied message, Try again, and Choose photo, and that no live `<video>` is playing.
3. **Desktop UA:** no auto `getUserMedia`, still "Drop a photo here" / Choose photo. (Optional but cheap if you already have a desktop project.)

These Playwright tests are **not** required in GitHub Actions (existing `checks.yml` runs typecheck, lint, `test:binder`, and build only; `test:public` is local). You must still run `test:scanner` locally and paste the result in the PR body.

### Manual real-phone checklist (for Jake, also paste into the PR)

Do this on a real iPhone (Safari) and a real Android (Chrome), over HTTPS (the Vercel preview), after granting camera access once:

- [ ] From Home and Browse, tap the search camera icon: `/scan` opens and the permission prompt appears (or the preview box says tap to open, and a tap shows the prompt).
- [ ] After allow: live rear-camera preview fills the box, framing corners are visible, Take photo and Choose photo are tappable (44px), no yellow tape on the viewfinder.
- [ ] Take photo freezes the frame, camera light turns off, crop then scan run, and a result appears.
- [ ] Scan another turns the live camera back on (or the box is tappable and then it does).
- [ ] Choose photo still opens the library; a library photo scans; Save photo is not offered for library shots; it is offered for a live-camera shot.
- [ ] Deny permission once (or reset the site permission and deny): short message, Try again works, Choose photo still works, no stuck spinner.
- [ ] Switch to Demo and back: camera light is off in Demo; Scan mode can start the camera again.
- [ ] Leave `/scan` while the camera is live: camera light turns off. Return and it can start again.
- [ ] Lock the phone or switch apps and come back: camera is not left on in the background.
- [ ] Desktop or laptop: no unexpected webcam light or permission prompt on `/scan`.

---

## 12. Out of scope

Auto-capture, flashlight, pinch-zoom, camera switching UI, desktop webcam, Figma, theme switches, Sanity content, env/Vercel changes, new paid services, and any change to matching, embeddings, or rate limits.
