# Security review: @emilirgi/ui wave 10

**Date:** 2026-12-22 · **Branch:** wave-10 · **Verdict:** Pass, no findings; README hardened

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | CodeBlock `html` | The one raw-HTML prop; its comment and the README say it comes from the app's own build only | — | Pass |
| 2 | Search | Hits and their text render as text; the query is marked by splitting text, never as HTML or a `RegExp` | — | Pass |
| 3 | Links | Every new link is a plain `<a>` under React's `javascript:` block or `safeHref`; the server tests feed `javascript:` to each | — | Pass |
| 4 | TagFilter history | A tag on another site threw in `pushState`; only this site's URLs go in the address bar now | — (correctness; QA bug) | Fixed |
| 5 | `jsonLd` | `<`, `>`, `&`, U+2028 and U+2029 escaped; tested with a closing script tag | — | Pass |
| 6 | Share | URL and title encoded; new tabs with `noopener noreferrer`; nothing loaded until a click | — | Pass |
| 7 | CSRF | `formFields` inside every new form, Helpful's two steps included; tested | — | Pass |
| 8 | Posts | The README lists the server checks for every new field, and now what to pass back after a React action | Low (documentation) | Fixed |
| 9 | CSP | No new inline styles; Shiki's `style` attributes and the `ld+json` tag in the README | — | Pass |
| 10 | Privacy | No storage, cookies, telemetry or network calls; stories invented | — | Pass |
| 11 | Dependencies | Unchanged since `main` | — | Pass |

Owner actions: none new. Deleting the `NPM_TOKEN` secret is still open.
