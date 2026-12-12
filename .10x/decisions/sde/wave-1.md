# SDE: wave-1

**Date:** 2026-12-12

## W0 spike: detail rows (ADR-010) — preferred form works
Run in a throwaway Vitest file (deleted) against react-aria-components 1.23.0:
- A wrapper component returning a fragment of two RAC `Row`s inside a dynamic `TableBody` builds
  into the collection: both rows render, keys stay unique (`a`, `a:detail`).
- `defaultExpandedKeys` on the first render works (state in a context above `Table`).
- Arrow Down moves from the row into its detail row and on to the next row.
- **`colSpan` must equal the column count exactly.** Too many or too few throws "Cell count must
  match column count". The count is not available where the collection is built, so the table
  keeps it in its expand context: the package's `Column` reports `collection.columnCount` from
  `TableStateContext` in a layout effect (header content renders in the real table), and
  `RowToggle` does the same. Detail rows render only once the count is known (one synchronous
  re-render before paint).
- The detail cell is in column 0, so React Aria gives it `role="rowheader"` when column 0 is the
  row header. Accepted: the detail row's header is its content.
- React Aria owns each row's DOM id, so `aria-controls` on `RowToggle` points at a `div` with our
  own id inside the detail cell.

Decision: the preferred form (`Row detail`) is built; `RowDetail` is not needed.

## What was built (W1–W5, commits e57fb76 → 433bf4e)
| Group | Parts | Files |
|---|---|---|
| W1 | `Disclosure`, `DisclosureGroup`, `SkipLink`, `SearchField`; `SearchIcon`, `MenuIcon` | foundations/Disclosure.tsx, SkipLink.tsx; forms/SearchField.tsx; lib/icons.tsx |
| W2 | `NavMenu`, `NavMenuGroup`, `SideNav`, `AppHeader`, `AppShell` (+ `AppShellContext`) | navigation/NavMenu.tsx, SideNav.tsx, AppHeader.tsx, AppShell.tsx |
| W3 | `Table` `expandedKeys`, `Row detail`, `RowToggle`; `TruncatedCell`, `DescriptionList`, `EmptyState` | data/Table.tsx, TruncatedCell.tsx, DescriptionList.tsx; feedback/EmptyState.tsx |
| W4 | `SiteHeader` `variant` and item `menu`; `SiteFooter`; `Closing` on SiteFooter | site/SiteHeader.tsx, SiteFooter.tsx, Closing.tsx; styles/site.css |
| W5 | 6 story files, motion rules, README, two size-limit lines, changeset | *.stories.tsx, styles/motion.css, README.md, .size-limit.json, .changeset/wave-1.md |

Tests: 119 (85 before wave 1, 34 added). Every v1 test passes unchanged. `check:full` green: 54
stories × 2 themes, 0 axe violations. Sizes: app frame 56.98 kB (budget 65), SiteHeader with a menu
24.73 kB (budget 30), first import unchanged at 35.87 kB.

## Deviations from the spec and plan
- **SiteHeader centring** moved from `absolute left-1/2 -translate-x-1/2` to a `1fr auto 1fr` grid on
  wide screens. The transform made the nav the containing block of the menu panel, so the panel
  could not span the header. Same centre line; QA compares the geometry.
- **NavMenu** gained `current` (aria-current on the word) and `openOnHover` accepts a media query;
  SiteHeader passes one with `min-width: 1024px` so the sheet never opens on hover. Its outside-press
  and panel-link listeners use the capture phase: React Aria's press handling stops propagation.
- **SiteFooter column titles are h2 when it stands alone** (h3 inside Closing, under its h2). Found
  by the a11y sweep (heading-order after an h1).
- **RowToggle takes an optional `id`**: cell content cannot see its row's key, so `Row detail` passes
  it through a context by wrapping its cells' content; cells generated from `columns` need the id.
- **Detail rows in a selectable table** join `disabledKeys` with `disabledBehavior: 'selection'`
  (still focusable). If the page passes its own `disabledKeys`, its `disabledBehavior` stands.
- **Version:** 0.1.0 was never published, so Changesets folds both changesets into one minor: the
  first publish is 0.1.0 and carries wave 1 (the spec said 0.2.0).
- **a11y sweep script** retries while Storybook's own axe pass is still running (a race that crashed
  one run).

## Tech debt and limits
- Detail rows render once a package `Column` or a `RowToggle` reports the column count. A table built
  only from React Aria's own `Column`, opened by `expandedKeys` without a RowToggle, shows no detail.
  Documented on `Row detail`; revisit if React Aria exposes the count at build time.
- With page-supplied `disabledKeys` in a selectable table, detail rows are fully disabled (not
  focusable), so links inside a detail are out of keyboard reach there.
- Hover intent is tested with fake timers in jsdom only; the real-pointer feel needs a browser check.
- `NavigationTree` is new in React Aria 1.23; SideNav's tests pin its attributes.
