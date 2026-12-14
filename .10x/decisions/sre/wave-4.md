# SRE: wave-4

**Date:** 2026-12-14

## Targets
Earlier targets hold. New release-blocking budgets: SignupForm 27 kB (23.66), wave 4 blocks 13 kB
(10.89). `/site` is 37.43 of 45 kB; waves 5 and 6 add to the same entry point, so measure it after
each batch. **Watch:** the app frame is still 62.82 of 65 kB (unchanged by wave 4).

## Runbook additions
- **"The header isn't see-through over the photo":** it needs `<SiteHeader over>`, a `PhotoHero`
  on the page (`data-hero="photo"`), a window 1024px wide or more, and a browser with scroll
  timelines (Chrome and Edge 115+, Firefox 156+ per MDN; other browsers keep the solid header, by
  design). With reduced motion or `data-motion="off"` it turns solid at the hero's end without a
  fade.
- **"Content hides under the announcement bar":** site.css must be loaded (it sets `--announce` while
  the bar is on the page); a custom fixed element needs `top: var(--announce, 0px)` too.
- **"The loop doesn't play":** VideoFrame `loop` rests under reduced motion or `data-motion="off"`;
  the visitor can still press play.
- **"Nothing happens after signing up":** SignupForm shows only what the site passes back:
  `message` with `tone` from the server function's result.
- **"The buttons look inverted on the brand ground":** by design: inside `ground-brand` the button
  takes the brand's ink as its fill.
- **"A logo disappears in dark mode":** logos keep their own colours; give a dark version or an
  inline SVG in `currentColor`.
- **"CI hangs at the a11y step":** a story whose animations never finish on their own; the sweep
  waits for time-based animations only, five seconds at most (fixed in wave 4).
