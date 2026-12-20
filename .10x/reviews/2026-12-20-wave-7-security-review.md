# Security review: @emilirgi/ui wave 7

**Date:** 2026-12-20 · **Branch:** wave-7 · **Verdict:** Pass, one finding fixed

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | The calendar file (`toIcs`) | A lone CR in an event's text, or a line break inside its `url`, could start a line of its own (an `ATTACH`, an alarm, a second event) in apps that split lines on CR | Medium where event text comes from others; low otherwise | Fixed (`6940823`): every line break escaped, other control characters dropped, a URL with whitespace or a control character left out; a test that fails on the old code |
| 2 | URLs | Event links keep only http(s) or a path; React blocks `javascript:` in every new `<a href>`; Google and Outlook.com links are built with `URLSearchParams` on fixed hosts | — | Pass, pinned by the server-render test (`javascript:` fed to five props) |
| 3 | Booking's post | `date`, `time` and `timeZone` are hidden inputs a visitor can change; a free slot can be booked twice | — | Pass (README: the server re-checks availability; validation and CSRF are the site's, as ContactForm's) |
| 4 | Honeypot | Opt-in; hidden from sight and assistive tech, out of the tab order, `autocomplete="off"`; no captcha or third-party script | — | Pass (README gives the server's check) |
| 5 | Dates | Anchored regular expressions and `@internationalized/date`; free text is empty with a development warning | — | Pass, tested |
| 6 | Injection | No `innerHTML`, `eval` or `Function` in the new parts | — | Pass |
| 7 | CSP | No inline style in the site parts or the still months; the date fields' React Aria styles are listed in the README | — | Pass, pinned |
| 8 | Dependencies | `@internationalized/date` `^3.12.4` added to production (already present through React Aria; one copy, check-dist fails on two); `npm audit --omit=dev`: 0 | — | Pass |
| 9 | Privacy | No telemetry or storage; story data invented, towns only, `.example` addresses, no phone numbers | — | Pass |

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
