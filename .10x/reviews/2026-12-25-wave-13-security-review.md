# Security review: @emilirgi/ui wave 13

**Date:** 2026-12-25 · **Branch:** `wave-13` · **Verdict:** Pass after one fix

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | Links | Every page links only to its own paths, `#`, `https://*.example` or `mailto:` on `.example` (recipes test); the status link opens with `noopener noreferrer` | — | Pass |
| 2 | Data out | No network call, storage or cookie in `recipes/`; both forms post only to the app's `action` | — | Pass |
| 3 | Raw HTML | None; `"><script>…` and `<img onerror>` in a query render escaped (test) | — | Pass |
| 4 | URL values | `page` from the URL reached Pagination unchecked: `?page=999` linked to page 998, `?page=2.5` to page 1.5. No script runs and nothing is read beyond the page, but a copied recipe would print broken links from any URL | Low | Fixed: kept to a whole page that exists; 5 tests |
| 5 | URL values | An unknown `?kind=` shows every integration; the query is `encodeURIComponent`'d into links | — | Pass |
| 6 | File upload | Type and size are checked only in the browser, and the no-script input has no size limit; two `cv` entries arrive without a script | Info | README: check type and size on the server; take the `cv` entry that has a file |
| 7 | Honeypot | `website` on the signup and the application | Info | README: the server drops a send that fills it |
| 8 | CSP | The recipes write no `style` (test). The parts they use write the `style` attributes the README's CSP section lists (FileUpload's input, hidden inputs, Slider) | — | Pass, no change |
| 9 | Sample content | Invented names and places, `.example` contacts, no phone or house numbers (test); proof marked as invented | — | Pass |
| 10 | Dependencies | None added | — | Pass |

## What the app that copies a recipe must still do

- Check every form on the server: required fields, the email, the file's type and size, the
  honeypot. The pages' checks are for the visitor's convenience, not a defence.
- Read `q`, `page` and `kind` from the URL as untrusted text. The recipes handle them safely when
  passed as props; the search index query is the app's.
- Store the CV for no longer than the page says (the hiring round, or six months when the box is
  ticked), and delete it after.
