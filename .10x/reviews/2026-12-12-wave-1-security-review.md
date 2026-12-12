# Security review: @emilirgi/ui wave 1

**Date:** 2026-12-12 · **Branch:** wave-1 · **Verdict:** Pass after one fix (finding 1)

| # | Area | Finding | Severity | State |
|---|---|---|---|---|
| 1 | URLs | A `javascript:` href on a SideNav item (or a Table `Row`) reached React Aria's `data-href`; a click on the row element ran it (shown in Chromium with a probe story). This bypassed React 19's block that v1 finding 8 relied on | Medium (only where nav or row links come from user-editable data) | Fixed: `safeHref` on every href passed to a React Aria row; unit test, a DOM test and a server-render test |
| 2 | URLs | Other schemes pass through | Low | Documented: README, "Links from data" |
| 3 | Injection | No raw HTML, `innerHTML`, `eval` or `Function` in wave 1 | — | Pass |
| 4 | New tabs | External links in menus, footer and visit block: `noopener noreferrer` | — | Pass |
| 5 | Listeners and timers | All removed or cleared on cleanup (NavMenu, SiteHeader, AppShell, TruncatedCell) | — | Pass |
| 6 | Focus | Drawer traps focus and returns it; NavMenu (disclosure pattern) does not trap, and Escape returns focus to its toggle | — | Pass |
| 7 | CSP | Server HTML inline styles: `--tree-item-level`, `--table-row-level`, `display` (pinned by test) | Low | Documented in README |
| 8 | Dependencies | None added; `npm audit --omit=dev`: 0 | — | Pass |
| 9 | Privacy | No requests, storage or telemetry added; story data uses `.example` and no house numbers | — | Pass |

## v1 finding 8, corrected
v1 said "`href` passes through; React 19 blocks `javascript:` URLs". That holds for elements React
renders with `href`, and React 19.3.1 does block them (checked on the server and in the browser). It
did not hold for React Aria rows, which v1's Table `Row` already exposed through `href`; the fix
covers it too, so 0.1.0 ships with the fix.

## Owner actions
None new. v1's owner actions (npm token scope, trusted publishing) still stand.
