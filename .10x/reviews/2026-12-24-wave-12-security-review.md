# Security review: @emilirgi/ui wave 12

**Date:** 2026-12-24 · **Branch:** wave-12 · **Verdict:** Pass after one fix

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | HTML | No raw HTML, `eval`, `Function` or links in `src/charts`; titles, labels, names and values render as React text | — | Pass |
| 2 | CSS from data | Colours are slot numbers that pick classes; no colour string or `url(` from data; no `style` attribute before or after the script | — | Pass |
| 3 | CSP | Ten charts under `default-src 'self'; style-src 'self'; script-src 'self'`: no violation in Chromium or Firefox | — | Pass |
| 4 | CSV | Formula prefixes (`=`, `+`, `-`, `@`, tab, CR) neutralised with `'`; quotes doubled; file name from letters, digits, spaces and hyphens; blob URL revoked | — | Pass |
| 5 | Canvas | Reads only its own 1px probe and computed colours; loads no image or font | — | Pass |
| 6 | Object keys from data | `assignSlots` read `colors[key]` from a plain object; a series keyed `constructor`, `toString` or `__proto__` ignored its colour (failed safe) | Low | Fixed (`1729026`), tested |
| 7 | Cost of data | DOM table capped at 1,000 rows (CSV has all); canvas past 5,000 marks; lines cut per pixel column; live window bounded by `keep` and `span`, one render a frame | — | Pass |
| 8 | Privacy | No storage, cookies, telemetry or network calls; stories invented | — | Pass |
| 9 | Dependencies | None added; `package.json` gains only the `./charts` export | — | Pass |

Owner actions: none new. Deleting the `NPM_TOKEN` secret is still open.
