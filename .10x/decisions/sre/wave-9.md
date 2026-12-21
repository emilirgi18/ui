# SRE: wave-9

**Date:** 2026-12-21

## Targets
Earlier targets hold. New release-blocking budgets:
- `/site` 100 kB for the wave (owner; 97.2 built).
- ProductHeader 49 (46.56), Cart with OrderSummary 37 (34.28), RatingInput 27 (24.56).
- BeforeAfter 24, ScrollRow 23, Locations 13, the server-safe shop and place parts 15 (12.59).

**Watch:** `/site` has 2.8 kB left. A further interactive `/site` part needs the owner's call again,
or its own entry (as ADR-017 did for dates).

## Runbook additions
- **"The wrong variant or quantity reached the cart":** the server must check every post, as the
  README lists: the variant exists and matches the options, the quantity is a whole number in stock,
  and each `line` and `remove` belongs to this visitor's cart. Before the script, ProductHeader posts
  no `variant`: work it out from the options.
- **"A choice made while the page was loading was lost":** fixed in wave 9 for ProductHeader, Cart
  and RatingInput. ContactForm and SignupForm (React Aria's text fields) still lose text typed before
  the script: a known gap.
- **"Add to cart does nothing before the page has loaded":** a browser-only function `action` posts
  nothing until the script runs (React's rule). Use a URL or a server function.
- **"The cart posted twice" or "a quantity jumped back":** the cart posts by itself only with a
  function action, once per 600 ms pause. Pass the new `lines` back. React's form reset is
  cancelled; quantities come from `lines`.
- **"A swatch shows empty":** its `color` contains `url(` or a backslash, which is refused (a
  fill's `url()` fetches from other sites in Chromium).
- **"Open now is missing on a cached page":** by design, Locations and Hours show it only once the
  page runs, in each place's own zone.
- **"The before/after photo blocks scrolling on a phone":** the track is `pan-y`; check that the
  app's CSP allows the inline `touch-action` and `--split` styles (README list).
