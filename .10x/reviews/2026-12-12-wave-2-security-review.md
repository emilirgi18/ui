# Security review: @emilirgi/ui wave 2

**Date:** 2026-12-12 · **Branch:** wave-2 · **Verdict:** Pass after one fix (finding 1)

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | URLs | Quote wrote a `javascript:` `cite` into `<blockquote cite>` unchanged (React guards `href`, not `cite`). Browsers do not follow `cite`, but scripts and reading tools may | Low | Fixed: the source is dropped from the attribute and the name's link; server-render test |
| 2 | URLs | Tag with `href` keeps it in React Aria's `data-href` and opens it itself, as SideNav and Table rows do | Medium where tags come from user data | Built with `safeHref` (W3); jsdom and server-render tests |
| 3 | URLs | Palette items, combo box rows, FeatureGrid cards, LogoRow, PeopleRow, Pricing actions render a real `<a>`: React's block holds | — | Pass, pinned by tests |
| 4 | Injection | No raw HTML, `innerHTML`, `eval` or `Function` in wave 2 | — | Pass |
| 5 | Listeners and timers | Palette `keydown` removed on cleanup; ActionBar's observer disconnected; Hours' timer cleared | — | Pass |
| 6 | Hidden controls | ActionBar is `inert` while hidden; the palette's content exists only while open | — | Pass |
| 7 | Keyboard capture | The palette takes Ctrl K or ⌘K (the browser's search shortcut) while mounted; only on an exact match, never inside another dialog | — | By design (ADR-012); `shortcut={null}` opts out; noted for consumers |
| 8 | CSP | Server HTML inline styles: CSS variables, fill and thumb positions, and React Aria's hidden inputs in Checkbox, Radio, Switch, Slider and RangeSlider (the last three since v1) | Low | Documented in the README with `style-src-attr`; pinned per part |
| 9 | New tabs | No wave 2 part opens a new tab | — | Pass |
| 10 | Dependencies | None added; `npm audit --omit=dev`: 0 | — | Pass |
| 11 | Privacy | No requests, storage or telemetry; images load only from URLs the page passes; story data uses `.example`, no house or phone numbers | — | Pass |

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token once a release has gone out
through trusted publishing (0.2.0 is the first).
