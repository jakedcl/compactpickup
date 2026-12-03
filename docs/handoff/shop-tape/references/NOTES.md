# Compact Pickup: VHS x Marketplace blend, 3 directions

Static HTML/CSS mockups, rendered with headless Chrome (Playwright, /usr/bin/google-chrome). Nothing in the repo, live site or Sanity was changed.

- **Contact sheet:** `contact-sheet.png` (half-size copy: `contact-sheet-sm.png`). It shows the top of each page; the per-screen PNGs are full length.
- **Screens:** `dir-a|dir-b|dir-c/{home,browse,truck}-{desktop,mobile}.png`. Desktop is 1440 px wide at 1x. Mobile is 390 px wide at 2x, so the PNG is 780 px wide.
- **Source:** `dir-x/*.html` (open in a browser). Generators are in `src/`: `base.py` holds the shared structure and `dir_a.py`, `dir_b.py`, `dir_c.py` are the skins. Rebuild with `python3 src/dir_a.py && python3 src/dir_b.py && python3 src/dir_c.py && python3 src/render.py dir-a dir-b dir-c && python3 src/sheet.py`.
- **Fonts:** VCR OSD Mono comes from the `vhs-theme-final` tag (`public/VCR_OSD_MONO_1.001.ttf`, now `fonts/vcr.ttf`). Geist and Geist Mono are the same Google files the earlier mockups used.
- **Tokens:** Marketplace values come from `src/styles/tokens.css` (`marketplace-v1`): white `#FFFFFF`, soft `#F6F6F7`, line `#E7E7EA`, ink `#0B0B0C`, muted `#6B6B76`, blue `#2F5BFF`. VHS values come from `docs/archive/vhs-theme/THEME.md`: OSD `#0033CC`, deep `#00115A`, yellow `#FFE14A`, accent ink `#161300`, the scanline recipe (1px dark lines every 3–4px) and the chromatic title shadow.
- **Data:** real Sanity data (xbw6uf6e/production) and photos, pulled Dec 1 2026. The 12 trucks shown are the BRAT, Courier, Toyota Pickup 2nd and 4th Gen, B-Series 4th Gen, Ranger 1st Gen, Datsun 620, Comanche (MJ), Hardbody D21, Rampage, Mighty Max / Ram 50 and S-10 1st Gen. The truck page is the **Jeep Comanche (MJ)**, which has three 1920 px+ photos, 4 engines, lineage and 4 sources.
- **Shared structure:** all three directions use the same layout. Header, then a search-first hero with an open suggestion list ("22r"), quick filter chips, popular trucks, truck of the week and makers. Browse is a filter sidebar, active chips and a card grid. The truck page is a gallery, a summary card with 6 key facts, tabs, a spec sheet, engines, lineage and sources. Only the skin and the detail pieces change, so you can swap parts between directions.

---

## A · Shop Tape (least grit)
**Idea:** the Marketplace catalog, almost as-is, with VHS-era shop ephemera stuck onto it. It looks like a clean binder that someone has been taping things into.
- **Keeps from Marketplace:** the white/soft/line palette, Geist everywhere for UI and reading, 12 px radius cards with the card shadow, the pop-shadow suggestion dropdown, the pill chips and the black primary button.
- **Keeps from VHS:** the yellow `#FFE14A` (as tape), OSD blue `#0033CC` (as stamp ink and stickers), and VCR OSD Mono, but only on tape and stamps.
- **Palette/type/texture:** about 90% white and gray. Yellow appears only as translucent masking tape with grain and torn ends. Blue is reserved for links and stamp ink. Textures are paper grain on the tape and a speckled ink mask on the stamp.
- **Reusable pieces:**
  1. **Tape-strip tag:** yellow masking tape with jagged ends and VCR text. It's used for kickers, active filter chips, year tags on cards and the "current" nav underline.
  2. **Tape-pinned photo:** two tape strips holding a photo at the corners. On the feature photo it also gets a white print border and a -1° tilt.
  3. **Die-cut sticker badge:** a pill or round sticker with a white border, a small shadow and a tilt, in yellow or blue. The text always comes from the data: "4WD", "Turbo", "22R inside", "4.0 six".
  4. **Rubber stamp:** a double-ruled VCR label in OSD blue with a speckle mask, e.g. "Sourced · 4 refs" on the truck summary.
  5. **VCR numerals** for engine hp.
- **Risks:** it's the most readable and the closest to what's live, but it could read as "Marketplace with stickers" if the stickers multiply. Cap it at about one sticker per 3 cards and one stamp per page. Performance is negligible: CSS clip-path plus a tiny inline SVG noise.

## B · OSD Broadcast (medium grit, digital)
**Idea:** the old VHS screen becomes the frame (header, hero, footer, truck summary), while the content inside is a light, calm Marketplace catalog. It feels like pressing PLAY on a tape and getting a clean catalog.
- **Keeps from VHS:** the OSD blue scanline bands, the yellow 3 px rule under the header, VCR OSD Mono for all chrome (nav, kickers, buttons, tabs, spec labels, footer), the yellow-bordered dark search field, yellow primary buttons with `#161300` ink, 2–4 px radii, the `--osd-deep` "now playing" well, the glance grid with yellow labels, and a faint chromatic shadow on the hero title.
- **Keeps from Marketplace:** the light `#F7F8FB` body with white cards and line borders, Geist for titles and reading text, the white suggestion dropdown, the striped spec table, the filter sidebar with counts and the card layout.
- **Palette/type/texture:** blue is structural and yellow means "action / selected / OSD text". Textures are scanlines, a vignette, REC corner brackets and a tracking bar. Nothing is paper-like.
- **Reusable pieces:**
  1. **Scanline header/footer band:** OSD blue with 1px scanlines, VCR nav and a yellow current tab.
  2. **OSD hero panel:** blue with scanlines and vignette, plus "PLAY ▶ SP" corner text and the yellow-bordered search.
  3. **OSD photo overlay:** "▶ 1984–88" in yellow VCR at the bottom-left of each card photo and "SP" at the top-right, over faint scanlines.
  4. **REC viewfinder frame:** corner brackets, "● REC SP", a year-range timecode, a "01 / 03" counter and a tracking bar on the truck hero and feature photo.
  5. **"CH 01" channel tab** on section headings.
  6. **Blue glance panel:** the truck summary card in OSD blue with yellow labels.
  7. **Yellow-selected filter row.**
- **Risks:** it's the most "VHS", and wrapping a big blue band around a light page can feel like two sites stitched together. The VCR caps at 12–13px are fine for short chrome, but they must never be used for paragraphs. Yellow text sits only on dark or photo ground (with a shadow). The scanlines are a static CSS gradient, so they're cheap, but keep them off large scrolling images on low-end phones. Any animation (tracking or roll) must respect reduced motion.

## C · Photocopy Zine (most grit, print)
**Idea:** the catalog is pasted onto a xeroxed skate-zine page. Square black-ruled boxes, halftone prints and label-maker tags supply the grit, while every data block stays a clean, rectangular, highly readable table.
- **Keeps from VHS:** OSD blue `#0033CC` as the one spot ink (halftone duotone, section numbers, hp numerals, scribbles), yellow `#FFE14A` as highlighter, and VCR OSD Mono for section numbers, big numerals, label-maker tags and figure captions.
- **Keeps from Marketplace:** Geist for headings and reading text, the search-first structure with the suggestion list, and the filter sidebar, card grid and spec/engine/lineage blocks (same information density). The page is near-white, not cream.
- **Palette/type/texture:** black ink, white boxes and very light grain on the page, with one blue spot color and a yellow highlighter. It has the heaviest texture vocabulary: halftone dot screens, torn bottom edges, faint photocopy grain, hand-drawn scribble circles, a "try an engine code" arrow note and 3 px black section rules.
- **Reusable pieces:**
  1. **Halftone duotone photo:** blue/white or yellow/black, with a dot screen and a torn edge. Use it for hero or feature art only; cards keep true-color photos.
  2. **Halftone fade:** a dot screen fading into the bottom of the real-color truck photo.
  3. **Label-maker (Dymo) tag:** a black embossed strip with white VCR text, e.g. "4WD · Command-Trac", "22R-TE · turbo". It's also used for active filter chips.
  4. **Highlighter swipe:** marks key words in the H1, the current nav item, search matches and the result count.
  5. **Scribble circle:** a blue hand-drawn loop around one stat ("173 hp", "135 hp"). Use one per page at most.
  6. **"01 /" numbered section heads with thick rules,** and the **Fig. caption** line.
  7. **Grayscale maker logos** in a ruled grid.
- **Risks:** it carries the most personality, but also the most risk of tipping into costume. Rotations and scribbles must stay rare, and halftone must never cover photos people need to inspect. The halftone duotone hides truck color, so use it only on decorative art. The square heavy borders add visual weight on long spec pages. Performance: blend modes (screen/multiply) on large images cost some paint time on mobile. The production version should pre-render the duotones as image assets rather than using live CSS blend modes.

---

## Mix-and-match ideas
- A calm default would be A's cards and filters, with B's scanline header band and OSD photo overlay on cards, plus C's label-maker tags for drivetrain and engine.
- For a more personality-forward site, take C's hero (halftone figure plus highlighter H1) and B's blue glance panel on the truck page.
- Treat yellow as one job per direction: in A it means "taped/annotated", in B it means "action/selected", and in C it means "highlighted". Pick one meaning for production.

## Caveats
- **Mockup-only UI:** a few elements have no backing feature today. These are the engine-family suggestion ("Engine: 22R family"), the "Sort: Oldest first" control, "Show 13 more", the "Jump to specs" / "Sources (4)" buttons, the truck-page tabs and the "Truck of the week" block. The B decorations ("CH 03", "REC", "01 / 03") are also invented.
- **Counts:** the filter counts and totals (57 trucks, 15 makers, 1970s 10, 1980s 15, 4WD 40) come from the Dec 1 pull. The "25 trucks" figure for 1970s + 1980s matches the data, and the 12 trucks shown are all from those decades.
- **Sticker and tag text:** all of it is taken from the data: "4.0 six" (AMC 242), "22R inside", "Turbo" (an engine config with turbo, including the Comanche's Renault diesel turbo) and "4WD · Command-Trac". The Comanche summary in Sanity says "1985 to 1992" while its yearRange is 1986–1992. I quoted it as-is.
- **Photos:** the Ford Courier's main photo is a period ad with text ("Ford's Courier… IS HERE!"), and it shows up first in Browse because of the oldest-first sort. The S-10 (1st Gen) photo is 600 px and the Ranger (1st Gen) photo is 768 px; both look soft at large sizes.
- **Font license:** the repo never shipped a license for VCR OSD Mono (per THEME.md), so confirm it before production. Glyphs it lacks, such as "·" and "▶", fall back to the system font in the browser.
- **Contact sheet:** it shows the top part of each page, cropped. Read the per-screen PNGs for the full pages.
