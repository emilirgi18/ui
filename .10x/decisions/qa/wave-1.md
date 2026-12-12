# QA: wave-1

**Date:** 2026-12-12 · **Verdict:** Pass (report: `reviews/2026-12-12-wave-1-qa-report.md`)

## Strategy
- **Behaviour, in jsdom:** each new part has tests for its keyboard path, its ARIA state and an axe
  pass (`expectNoAxeViolations`). 40 new tests (125 in all): Disclosure 4, SearchField 3, navigation 12 (NavMenu,
  SideNav, AppShell, AppHeader), table rows 8, EmptyState 1, site 7 (split header, menu panel,
  SiteFooter variants, Closing on SiteFooter), and from Phase 5: server render 3, `safeHref` 2,
  row links 1. Every v1 test passes unchanged; that is the
  regression net for Table, SiteHeader and Closing, which changed.
- **Real browser, every story:** the axe sweep (`npm run a11y`) on 54 stories in light and dark.
- **Geometry against main:** the site Page story measured on `main` and `wave-1` at 1440, 1024, 820
  and 390 (header, brand, nav and its links, action, menu button, every section, Closing, its links
  and headings, page height). The header's centring changed, so this was the regression to rule out.
- **Pointer and touch, in a real browser:** hover intent, click-opened menus, outside press,
  Escape, the drawer at 390, a link tap in the drawer, the table at 390.
- **Server render:** every new part rendered with `react-dom/server`
  (`src/lib/server-render.test.tsx`): nothing throws, the inline styles are the three the README
  names, no runnable `javascript:` URL.

## Quality gates
`npm run check:full` green before each commit that ships code. Budgets: app frame 65 kB, SiteHeader
with a menu 30 kB; v1 budgets unchanged.

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | SiteFooter | Column titles were h3 straight after a page's h1 when the footer stands alone (heading-order) | Fixed in W5: h2 alone, h3 inside Closing |
| 2 | a11y sweep | Crashed when Storybook's own axe pass was still running | Fixed in W5: waits and retries |
| 3 | Table | On a touch screen the 44px row toggle and its label broke onto two lines in a narrow column | Fixed in Phase 5: a cell holding a RowToggle does not wrap; the table's frame scrolls |
| 4 | Stories | An Avatar's initials inside an IconButton labelled "Account" failed label-in-name | Story fixed (an icon); consumer note in the report |
| 5 | SideNav, Table rows | A `javascript:` href reached React Aria's `data-href` and ran on a row click | Fixed in Phase 5 (security finding 1) |

## Not covered
Safari, Firefox, real touch devices, screen readers (VoiceOver, NVDA), right-to-left, and the
package inside a real Next.js app (v1 did that; wave 1 adds no new entry points and check-dist passes).
