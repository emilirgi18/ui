# Security review: @emilirgi/ui wave 14

**Date:** 2026-12-25 · **Branch:** `wave-14` · **Verdict:** Pass

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | URL values | Pagination's `{page}` takes only a whole page that exists; the search recipe encodes the query, so `{page}` typed by a visitor stays text in the link | — | Pass (tested) |
| 2 | Links from data | PageTop, PeopleRow and LogoRow print the app's strings as text; `href`s are the app's, and React replaces `javascript:` | — | Pass |
| 3 | File upload | Before the script, FileUpload's native input has `accept` and `required` but no size limit; an early pick is checked after hydration. The server checks type, size and count (README) | Info | Documented |
| 4 | File upload | One `cv` entry without a script, where wave 13 sent two | — | Pass (tested, Chromium and Firefox) |
| 5 | CSP | FileUpload with `name` writes no `style` attribute on the server; README updated | — | Pass (tested) |
| 6 | Raw HTML | None added outside tests | — | Pass |
| 7 | Dependencies | None added or changed | — | Pass |
| 8 | The owner's details | None in shipped or copied files | — | Pass |

Notes: `decisions/security/wave-14.md`.
