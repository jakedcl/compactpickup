# Mockup vs built

Mockups: `docs/handoff/shop-tape/references/dir-a/` (on branch `handoff/shop-tape-brief`, not part of this PR). Screenshots: `screenshots/after/{390,1440}/`, taken from the production build with real Sanity data (live data is sorted oldest-first, so the first trucks differ from the mockup's picks).

| Screen | Mockup | Screenshot | Match |
|---|---|---|---|
| Home | `home-desktop.jpg`, `home-mobile.jpg` | `home.jpg` | Matches on kicker tape with real counts, soft hero wash, ink-bordered search with camera icon and black Search button, quick chips with counts, year tape on every card, tilted featured photo with print border. Differs because the mockup-only parts are not built: the open "22r" suggestion state with an engine-family row, "Truck of the week" (the existing featured slideshow is used instead), hand-written stickers ("22R inside", "4WD"), and the header search pill with a `/` hint. No Turbo sticker shows on Home today because none of the first 8 trucks has a turbo engine; one would appear automatically. |
| Browse (default) | `browse-desktop.jpg`, `browse-mobile.jpg` | `browse.jpg` | Matches on the CATALOG kicker tape, current-nav tape, Marketplace cards, a year tape and a blue Turbo sticker on every card whose data has them, right-aligned count. Differs because the existing top filter bar and mobile sheet are kept (the mockup shows a left sidebar) and there is no Sort control. |
| Browse (2 filters) | `browse-desktop.jpg` (chips row) | `browse-filtered.jpg` | Matches: active filters are yellow tape chips inside 44px buttons, "Clear all" stays a blue link. |
| Truck, turbo | `truck-desktop.jpg`, `truck-mobile.jpg` | `truck-turbo.jpg` | Matches on kicker "JEEP · 1986-1992", summary card with fact grid, Sourced stamp, mono hp numerals, mono source numbers. Differs: the mockup's tape pins on the photo were removed on request; the sticker says Turbo (from the engine data) and sits bottom-left, not "4.0 six" bottom-right; no tabs, no Sources button; the stamp is hidden below 640px to keep the mobile first screen within 3 identity elements. |
| Truck, no turbo | `truck-desktop.jpg` | `truck-no-turbo.jpg` | Same as above, with no sticker because the data has no turbo engine. |
| Maker | none | `maker-subaru.jpg` | Plain Marketplace plus the current-nav tape and a Manufacturer kicker. |
| 404 | none | `not-found.jpg` | Existing copy, one "404" kicker tape. |
| Shop Tape styleguide | none | `styleguide-shop-tape.jpg` | Every variant and the three torn shapes on `/styleguide/shop-tape`. |
