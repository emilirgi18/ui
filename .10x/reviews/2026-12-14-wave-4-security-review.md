# Security review: @emilirgi/ui wave 4

**Date:** 2026-12-14 · **Branch:** wave-4 · **Verdict:** Pass

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | URLs | New links, SignupForm's action and the video's source are real attributes: React's `javascript:` block holds; quote `cite`s go through `safeHref` | — | Pass, pinned by the server-render test |
| 2 | External links | `target="_blank"` always with `rel="noopener noreferrer"` | — | Pass, tested |
| 3 | The form | SignupForm keeps and sends nothing itself; the site's URL or server function validates and stores | — | Pass (README) |
| 4 | Injection | No raw HTML, `innerHTML`, `eval` or `Function` | — | Pass |
| 5 | CSP | No new inline style in server HTML; the header's switch is CSS | — | Pass, pinned |
| 6 | Requests and storage | Nothing stored; the video loads nothing before the press | — | Pass |
| 7 | Dependencies | None added; `npm audit --omit=dev`: 0 | — | Pass |
| 8 | Privacy | No telemetry; story data invented, `.example` addresses | — | Pass |

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
