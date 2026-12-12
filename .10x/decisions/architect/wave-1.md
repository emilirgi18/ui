# Architect: wave-1

**Date:** 2026-12-12 · **ADRs:** 009, 010 · **Spec:** `.10x/specs/2026-12-12-wave-1-design.md`

## Components and boundaries
```
src/
├─ foundations/  + Disclosure.tsx (Disclosure, DisclosureGroup) · SkipLink.tsx
├─ forms/        + SearchField.tsx
├─ navigation/   + NavMenu.tsx (NavMenu, NavMenuGroup) · SideNav.tsx · AppHeader.tsx
│                + AppShell.tsx (AppShell, AppShellContext; imports overlays/Drawer, ADR-009)
├─ feedback/     + EmptyState.tsx
├─ data/         Table.tsx (+ expandedKeys, Row detail, RowToggle; ADR-010) · TruncatedCell.tsx
│                + DescriptionList.tsx
└─ site/         SiteHeader.tsx (+ variant, item menus) · SiteFooter.tsx · Closing.tsx (on SiteFooter)
```
- Allowed edges: `forms|navigation → overlays/Popover`, `navigation → overlays/Drawer` (ADR-009).
- `site/` may import every app folder (unchanged); SiteHeader imports `NavMenu`.

## Data flow
- **Disclosure state:** React Aria's, controlled or not (`isExpanded`, `expandedKeys`).
- **NavMenu:** a `NavMenuGroup` is a `DisclosureGroup` (one open). Hover intent lives in NavMenu:
  open after 150ms, close 300ms after the pointer leaves the item and its panel.
- **SideNav:** data in (`sections` or `items`), `currentHref` in. Ancestors of the current item
  start open (`defaultExpandedKeys`, computed once). `onNavigate` from `AppShellContext` closes the
  drawer.
- **AppShell:** owns `navOpen`. Provides `{ inShell, navOpen, openNav, closeNav, navId }` to
  AppHeader (menu button) and SideNav (close on navigate).
- **Table:** `expandedKeys` state at `Table` (controlled or not), shared by `TableExpandContext`;
  `Row` reads it to render its detail; `RowToggle` reads the row's key from a row context.

## Failure modes
| Failure | Effect | Guard |
|---|---|---|
| React Aria cannot build two rows from one `Row` | Detail rows don't render | Spike first; `RowDetail` fallback (ADR-010) |
| NavigationTree API shifts in a 1.23 patch | SideNav breaks | Pinned `~1.23`; tests assert `aria-current` and expansion |
| Hover opens a panel on touch | Panel flickers on tap | Hover intent only under `(hover: hover) and (pointer: fine)` |
| Drawer stays open after a link in it | The page changes behind a modal | SideNav calls `closeNav` on every link press |
| A Server Component imports AppShell's context | Build error | The context is in a `"use client"` file; check-dist keeps the directive |
| Closing refactor changes geometry | Site pages shift | Site tests unchanged; page story compared at 390, 820, 1440 |

## Trade-offs taken
- Detail rows over tree rows: public API over native treegrid keys (ADR-010).
- AppHeader slots over props for actions: fewer imports, more composition for the app.
