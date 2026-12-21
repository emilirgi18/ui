# Security review: @emilirgi/ui wave 8

**Date:** 2026-12-21 · **Branch:** wave-8 · **Verdict:** Pass, two findings fixed

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | Row links (ListView, Tree, DataTable) | React Aria's rows open their own links, so React's `javascript:` guard doesn't apply; the code used `safeHref` but nothing tested it | Low (guarded; a future change could drop it unnoticed) | Fixed (`9433321`): server-render test feeds `javascript:` to all three and a virtual table; fails without `safeHref` |
| 2 | The inspector's width | A width from a cookie that parsed to `NaN` wrote `NaNpx`; the column lost its width | Low (layout only; no injection, the value goes through a style object) | Fixed (`9433321`): non-finite widths open at 320px; tested |
| 3 | Files | Type, size and count checks run in the browser only | — | Pass (README: check type by content, size and count on the server; FileUpload sends nothing) |
| 4 | Drops, pastes, drag data | Drops keep file items only; lists accept no outside drops; a dragged row carries only its id | — | Pass |
| 5 | Previews | Object URLs revoked on removal and unmount; opt-in; need `img-src blob:` | — | Pass (README) |
| 6 | Wizard | `onNext` is a browser check | — | Pass (README: check every step on the server) |
| 7 | Tags, colour, search | Hidden inputs per tag; `#rrggbb` from anchored patterns; no regular expression built from input | — | Pass, tested |
| 8 | Injection | No `innerHTML`, `eval` or `Function` in the new parts | — | Pass |
| 9 | CSP | New inline styles listed in the README and pinned by the server-render test | — | Pass |
| 10 | Dependencies | Production unchanged; `react-hook-form` an optional peer and a dev dependency (MIT, no dependencies or install scripts, integrity-locked); `npm audit --omit=dev`: 0 | — | Pass |
| 11 | Privacy | No telemetry or storage; story data invented, towns only, `.example` addresses, no phone numbers | — | Pass |

## Accepted
Right-to-left override characters in a file name can disguise its extension on screen; FileUpload
shows only the person's own picks and checks the real name. Apps listing others' uploads should
show names their server has cleaned.

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
