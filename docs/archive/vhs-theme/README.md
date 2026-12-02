# VHS theme archive

This folder is a stand-alone kit for Compact Pickup's original VHS blue/yellow UI.

It is not used by the running site. Nothing in this folder is imported by the app, and TypeScript, ESLint, and Next.js are configured to ignore it.

**Source of truth:** git tag `vhs-theme-final` (commit `67005c9969749ba2ed7e49dc77bb24ec8ed2a491`), which is `main` as of 1 Dec 2026 — the last commit that still shipped this look. The redesign lives on other branches and must not be merged in order to keep this tag valid.

## What's in here

| Path | What it is |
|---|---|
| [THEME.md](./THEME.md) | Design spec extracted from the real CSS and components: palette, type, space, effects, and component recipes |
| [AGENT-PROMPT.md](./AGENT-PROMPT.md) | A prompt you can paste into a coding agent to apply this theme to another project |
| [reference/](./reference/) | Verbatim copies of the VHS CSS, components, Tailwind/PostCSS setup, VCR OSD Mono font, and header icon. See [reference/INDEX.md](./reference/INDEX.md) |
| [screenshots/](./screenshots/) | Phone (390px) and desktop (1440px) captures of the old site, taken from a local production build of the tag |

## Restore the old site exactly

The tag is a complete checkout of the site at that commit, not just the theme files.

From a clone of this repository:

```sh
# Option A: move the current worktree to the old site
git checkout vhs-theme-final

# Option B: leave the current branch alone and add a second worktree
git worktree add ../compactpickup-vhs vhs-theme-final
cd ../compactpickup-vhs
```

Then install and run (Node 20.9 or newer):

```sh
npm ci
cp .env.example .env.local
```

Set these four public Sanity variables in `.env.local`. They are the same project and dataset the live catalog already uses; the values also appear in `npm run test:public` on later branches (`xbw6uf6e` / `production`). Do not put tokens or other secrets in this file unless you are running the binder or scanner yourself.

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `SANITY_STUDIO_PROJECT_ID`
- `SANITY_STUDIO_DATASET`

```sh
npm run dev
```

Open http://localhost:3000. A production build (`npm run build` then `npm run start`) also needs those four variables.

The public catalog (home, browse, truck pages, timeline, game) works with only those Sanity reads. The scanner at `/scan` and the private binder at `/binder` need the other variables listed in `.env.example` (database, object storage, auth). Those are not required to look at the VHS UI.

The first visit to `/` plays the boot overlay (`VhsBoot`) unless the browser prefers reduced motion or `sessionStorage` key `cp-vhs-boot` is already `'1'`. Press Skip, Escape, Enter, Space, or click the overlay to dismiss it.

## Reuse the theme in another project

1. Read [THEME.md](./THEME.md) for tokens, type, space, and component recipes.
2. Copy what you need from [reference/](./reference/) (start with `globals.css`, `VCR_OSD_MONO_1.001.ttf`, and the components listed in the index).
3. Or paste [AGENT-PROMPT.md](./AGENT-PROMPT.md) into a coding agent, pointed at this folder.

Rules of thumb: drive color and type through the CSS variables in `:root`, keep content and data untouched, and keep text readable against the blue field (ink on `--osd`, dark ink on `--accent`).

## Font

The face is **VCR OSD Mono**, file `public/VCR_OSD_MONO_1.001.ttf` at the tag (copied here as `reference/VCR_OSD_MONO_1.001.ttf`, 75,864 bytes). It is loaded with `@font-face` in `globals.css` as `'VCR OSD Mono'`, with `'Courier New', monospace` as fallback. The filename includes `1.001`, the usual version for this face by Riciery Leal. This kit does not include a separate license file because the repo at the tag did not ship one. Confirm the license with the original distributor before you ship the font in a new product.
