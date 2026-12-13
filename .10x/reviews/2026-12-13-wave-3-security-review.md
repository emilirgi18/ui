# Security review: @emilirgi/ui wave 3

**Date:** 2026-12-13 · **Branch:** wave-3 · **Verdict:** Pass

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | URLs | New links (cards, ListCard rows and "See all", PageHeader tabs) render real `<a>` elements: React's block holds; none uses `data-href` | — | Pass, pinned by the server-render test |
| 2 | Injection | No raw HTML, `innerHTML`, `eval` or `Function`; the strip tooltip shows text | — | Pass |
| 3 | Storage | The folding menu stores nothing; persistence is the app's (README: a cookie with "folded" or "full") | — | Pass (ADR-013) |
| 4 | CSP | No new inline style in server HTML | — | Pass, pinned per part |
| 5 | Listeners and timers | Media listeners unsubscribe; the tooltip timer clears on hide and unmount | — | Pass |
| 6 | Hidden controls | A clean SaveBar is `hidden`; the drawer's menu copy has no strip handlers | — | Pass |
| 7 | Dependencies | None added; `npm audit --omit=dev`: 0 | — | Pass |
| 8 | Privacy | No requests, storage or telemetry; story data invented, `.example` addresses | — | Pass |

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
