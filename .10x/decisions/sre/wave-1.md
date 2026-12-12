# SRE: wave-1

**Date:** 2026-12-12

## Targets
The v1 targets hold (`sre/ui-package.md`). Two new release-blocking budgets:
| Budget | Limit | Now |
|---|---|---|
| AppShell + AppHeader + SideNav (the app frame) | 65 kB | 57.1 kB |
| SiteHeader with a menu panel | 30 kB | 24.7 kB |

## What can break, and where it shows
| Dependency | Risk | Signal |
|---|---|---|
| React Aria `NavigationTree` (new in 1.23) | Attribute or slot changes on upgrade (`isCurrent`, `slot="chevron"`, the link inside an item) | SideNav tests pin them; the axe sweep |
| React Aria table rows | The detail row's `colSpan` must equal the column count, or React Aria throws | `table-rows.test.tsx`; ADR-010 has the fallback (`RowDetail`) |
| React Aria `openLink` | Rows open `data-href` themselves; `safeHref` exists because of it | `app-navigation.test.tsx` (row links), `server-render.test.tsx` |
| React's `javascript:` stand-in | `safeHref` copies React's test and stand-in | `safe-href.test.ts` |
| Storybook's a11y addon | Its own axe run races the sweep | the sweep retries for 5 s, then fails loudly |

## Runbook additions
- **React Aria upgrade:** besides v1's steps, read the changelog for NavigationTree, table rows and
  `openLink`. If React Aria starts sanitising `data-href` itself, `safeHref` can stay (harmless) or
  go in its own change with its tests kept.
- **"Menus open on hover on my touch laptop":** NavMenu's `openOnHover` media query is the knob;
  SiteHeader passes `(hover: hover) and (pointer: fine) and (min-width: 1024px)`.
- **"The detail row is empty":** the table has no package `Column` and no `RowToggle` to report the
  column count (documented limit in `sde/wave-1.md`); use the package's `Column`.
- **The axe sweep fails with "Axe is already running":** the addon took longer than 5 s; raise the
  retry count in `scripts/a11y-stories.mjs` or turn the addon's auto-run off for the sweep.
