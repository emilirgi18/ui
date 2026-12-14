# Security review: @emilirgi/ui wave 6

**Date:** 2026-12-14 · **Branch:** wave-6 · **Verdict:** Pass

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | HTML in `Prose` | HTML passed through `dangerouslySetInnerHTML` is written as it is; sanitising what others can write is the site's | — | Pass (README, in bold) |
| 2 | URLs | New links and CookieBar's action are real attributes: React's `javascript:` block holds; `OnThisPage` builds only `#` fragments | — | Pass, pinned by the server-render test |
| 3 | The consent form | Posts by default, sets no cookie, stores nothing; keeping the choice and CSRF are the site's; Accept and Reject look the same | — | Pass (README) |
| 4 | Dates | One anchored regular expression and `Intl`; free text shows as text | — | Pass, tested |
| 5 | Injection | No `innerHTML`, `eval` or `Function` in the new parts | — | Pass |
| 6 | CSP | The covers wrote an inline `--pos` style a strict policy drops | Low | Fixed (a class), pinned |
| 7 | Dependencies | None added; `npm audit --omit=dev`: 0 | — | Pass |
| 8 | Privacy | No telemetry; story data invented, `.example` addresses, no phone numbers | — | Pass |

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
