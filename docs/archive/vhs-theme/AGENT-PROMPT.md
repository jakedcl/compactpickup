# Prompt: apply the Compact Pickup VHS theme

Paste the block below into a coding agent, and point the agent at this folder (or copy the folder into the target repo first). Replace the project path if needed.

---

Apply the Compact Pickup VHS blue/yellow theme to this project.

The theme kit is in `docs/archive/vhs-theme/` (or the path I give you). Read `THEME.md` first and use the verbatim CSS and components in `reference/`. Screenshots in `screenshots/` show the intended look at 390px and 1440px.

Do this:

1. Keep all content, data, routes, and product behavior unchanged. This is a visual theme, not a rewrite of the app.
2. Drive color, typography, and spacing through the CSS variables in `reference/globals.css` (`--osd`, `--osd-deep`, `--ink`, `--muted`, `--faint`, `--line`, `--line-strong`, `--accent`, `--accent-ink`, `--ok`, `--bad`, `--space-1` through `--space-9`, `--measure`, `--page`, `--font-display`, `--font-body`). Do not invent a parallel palette.
3. Self-host VCR OSD Mono from `reference/VCR_OSD_MONO_1.001.ttf` with the `@font-face` in `globals.css`. Use `'VCR OSD Mono', 'Courier New', monospace` for both display and body. Do not switch the visible UI to another font.
4. Rebuild chrome with the recipes in `THEME.md`: sticky header and footer, 2px-radius translucent buttons and chips, yellow accent for current/selected/primary actions, yellow-border search fields on a dark fill, 4:3 or 16:10 stills, yellow uppercase kickers and labels. Reuse the reference CSS files where they fit (`globals.css`, `vhs-hero.css`, `find.css`, `home-game.css`) rather than approximating.
5. Optional set pieces, only if the product has a place for them: the `VhsBoot` intro (session key `cp-vhs-boot`, skip when `prefers-reduced-motion`), the `TapeShelf` cassette row, and the `createVhsClick()` tick (the helper exists; it was not wired on the original home page — wire it only if we ask).
6. Accessibility floor: readable contrast (pale ink `#f4f7ff` on `#0033cc`, dark `#161300` on `#ffe14a`), 44px minimum hit targets, visible `:focus-visible` outlines (`2px solid` accent, 3px offset unless the reference says otherwise), and honor `prefers-reduced-motion`.
7. Confirm the font license with the original distributor before shipping VCR OSD Mono in a new product. The kit copies the file as it appeared in Compact Pickup; it does not include a separate license.

Match the screenshots and the spec. If a layout choice is not in `THEME.md` or `reference/`, prefer a calm blue field, yellow labels, and the existing component recipes over new decoration.
