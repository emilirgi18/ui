# Security review: @emilirgi/ui wave 5

**Date:** 2026-12-14 · **Branch:** wave-5 · **Verdict:** Pass

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | URLs | New links, the gallery's `full` and ContactForm's action are real attributes: React's `javascript:` block holds; image `src`s are fetched, never run | — | Pass, pinned by the server-render test |
| 2 | External links | `target="_blank"` always with `rel="noopener noreferrer"` | — | Pass, tested |
| 3 | The form | ContactForm keeps and sends nothing itself; it posts by default; validation, spam, limits and CSRF are the site's | — | Pass (README) |
| 4 | Injection | No raw HTML, `innerHTML`, `eval` or `Function`; answers render as escaped text | — | Pass |
| 5 | CSP | No new inline style in server HTML; the switch is CSS | — | Pass, pinned |
| 6 | Requests and storage | Nothing stored; a full image loads only when shown | — | Pass |
| 7 | Dependencies | None added; `npm audit --omit=dev`: 0 | — | Pass |
| 8 | Privacy | No telemetry; story data invented, `.example` addresses, no phone numbers | — | Pass |

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
