# Security review: @emilirgi/ui wave 9

**Date:** 2026-12-21 · **Branch:** wave-9 · **Verdict:** Pass, one finding fixed, README hardened

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | Swatch colours (ProductCard, ProductHeader) | A `color` with `url(...)` made Chromium fetch from any site on every visit (Firefox didn't); a catalogue colour could call a tracker | Low (no script; leaks IP and page) | Fixed (`b08ca99`): `url(` and backslashes drawn empty; server test with an escaped spelling |
| 2 | Cart posts | The README didn't say that `line` and `remove` must be lines of the visitor's own cart; an app trusting ids could let one visitor change another's cart | Low (documentation; the package stores nothing) | Fixed: README lists every server check per post |
| 3 | Code field | No word on limiting tries | Low (documentation) | Fixed: README |
| 4 | Links | Every link is a plain `<a>` under React's `javascript:` block; the empty cart's link was untested | — | Pass; test added |
| 5 | Pre-hydration fix | Reads only its own form, matches option ids, parses whole numbers, finds lines without building selectors | — | Pass |
| 6 | Labels | App text into labels; React escapes; the `$` bug was correctness only | — | Pass (fixed as QA bug 3) |
| 7 | CSRF | `formFields` inside every form | — | Pass (tested) |
| 8 | CSP | Inline styles only as the README lists; swatches by attribute | — | Pass |
| 9 | Injection | No `innerHTML`, `eval`, `Function` or `RegExp` from data | — | Pass |
| 10 | Dependencies | Unchanged since `main` | — | Pass |
| 11 | Privacy | No storage or telemetry; stories invented, no numbers or phones; no map loaded | — | Pass |

Owner actions: none new; deleting the `NPM_TOKEN` secret is still open.
