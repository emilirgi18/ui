# Engineering Manager: wave-1

**Date:** 2026-12-12 · Tasks are at most half a day. Each group ends in a commit with
`npm run check` green and the status file updated.

| # | Task | Depends on | Size |
|---|---|---|---|
| **W0** | **Spike** | | |
| 0.1 | Detail rows: can one `Row` wrapper add a second React Aria row; column count from table state (ADR-010) | – | S |
| **W1** | **Foundations and form** | | |
| 1.1 | `Disclosure`, `DisclosureGroup`; `SkipLink`; `SearchIcon`, `MenuIcon` in lib/icons | – | M |
| 1.2 | `SearchField` | – | S |
| **W2** | **App navigation** | W1 | |
| 2.1 | `NavMenu`, `NavMenuGroup` (toggle, hover intent, Escape, focus-out) | 1.1 | M |
| 2.2 | `SideNav` on NavigationTree (sections, current route, ancestors open) | – | M |
| 2.3 | `AppHeader`, `AppShell` (context, Drawer under 1024, skip link, main) | 2.2, 1.1 | M |
| **W3** | **Data** | W0 | |
| 3.1 | Table `expandedKeys`, `Row detail`, `RowToggle` (or `RowDetail`, per the spike) | 0.1 | M |
| 3.2 | `TruncatedCell`, `DescriptionList`, `EmptyState` | – | M |
| **W4** | **Site** | W2 | |
| 4.1 | `SiteHeader` `variant` and item `menu` (mega panel; sheet rows) | 2.1 | M |
| 4.2 | `SiteFooter` (columns, dark, visit); `Closing` on top of it | – | M |
| **W5** | **Docs and release** | W1–W4 | |
| 5.1 | Stories (every state, light and dark; AppShell page; site page), motion.css rules | | M |
| 5.2 | README table, size-limit lines, changeset 0.2.0, `check:full` | | S |

Order: W0 → W1 → W2 → W3 → W4 → W5. W3.2 and W4.2 need nothing before them and can move up if
something blocks.

## Risks and unknowns (front-loaded)
- The spike (0.1) decides the detail-row API before any table code.
- NavigationTree is new: 2.2 starts by rendering it bare in a test to learn its DOM and roles.
- Hover intent and focus-out in NavMenu are the trickiest behaviour; tested with fake timers.
