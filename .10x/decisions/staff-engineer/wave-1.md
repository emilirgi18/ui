# Staff Engineer: wave-1

**Date:** 2026-12-12

## Patterns (same as v1, applied)
- One component per file; tests in the group's test file (`navigation.test.tsx`, …) as v1 does;
  stories in the group's stories file.
- `data-slot` on every root and part. New names: `disclosure`, `disclosure-trigger`,
  `disclosure-panel`, `disclosure-chevron`, `skip-link`, `search-field`, `nav-menu`,
  `nav-menu-toggle`, `nav-menu-panel`, `side-nav`, `side-nav-item`, `app-header`, `app-shell`,
  `app-main`, `row-toggle`, `detail-row`, `truncated-cell`, `truncate-toggle`, `description-list`,
  `empty-state`, `site-footer`. Existing names stay (`site-header`, `nav-link`, `footer-link`,
  `closing`).
- Variants named for intent: `SiteHeader variant: centre | split`, `SiteFooter variant: columns |
  dark | visit`.
- Every default string is a prop with an English default (`labels` object where there are
  several, as `SiteHeader` and `Pagination` do).
- Data props for navigation (`sections`, `items`, `menu`), composition for content
  (`Disclosure` children, `Row detail`).

## Cross-cutting
- **Server-safe:** `SkipLink`, `DescriptionList`, `EmptyState`, `SiteFooter`, `Closing` carry no
  directive and no hooks. Everything else is `"use client"`.
- **Focus:** the one `focusRing`; the skip link is the first Tab stop on every page that uses
  SiteHeader or AppShell.
- **Touch:** 44px minimum for toggles (`RowToggle` and `NavMenu`'s toggle are 44px tall on coarse
  pointers, 28px on fine).
- **Motion:** only in `motion.css`, keyed on `data-slot` and React Aria's `data-expanded`; at rest
  under reduced motion and `data-motion="off"`.
- **Icons:** reuse `ChevronDownIcon` and `ChevronRightIcon`; add `SearchIcon` and `MenuIcon` to
  `lib/icons.tsx` (SiteHeader's inline menu glyph moves there).

## Tests per part
Keyboard first, then pointer, then `expectNoAxeViolations`, as v1. jsdom has no layout, so
TruncatedCell's overflow check is tested by stubbing `scrollHeight`/`clientHeight`, and the hover
timers with fake timers.
