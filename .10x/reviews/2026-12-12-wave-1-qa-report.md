# QA report: @emilirgi/ui wave 1 (ships in 0.1.0)

**Date:** 2026-12-12 · **Branch:** wave-1 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint, format | Pass |
| Tests | 125 passed (85 from v1, unchanged; 40 for wave 1) |
| Contrast (tokens, light and dark) | Pass, unchanged |
| check-dist | 29 client modules, 40 server-safe, exports complete |
| publint / attw | Pass |
| Size (brotli) | First import 35.87 kB, Button 20.38, all 105.11 (v1 95.4), app frame 57.12 (budget 65), SiteHeader with a menu 24.73 (budget 30), /site 27.06, server-safe 8.77 and 9.17 |
| Storybook build | Pass |
| axe sweep (Chromium) | 54 stories × light and dark, 0 violations |
| Geometry against main | Site Page story at 1440, 1024, 820 and 390: header, brand, nav and links, action, menu button, every section, Closing with its links and headings, page height: **0 differences** |
| Hover intent (Chromium, 1440) | Opens after 150 ms (closed at 50, open at 450); a hover-opened panel closes 300 ms after leaving (open at 100, closed at 600); a click-opened panel stays open when the pointer leaves; a press outside closes it; Escape closes and returns focus to "More in Boards" |
| App frame at 390 (Chromium, touch emulation) | Sidebar out of the page (`display: none`), no sideways scroll; Menu (44 px, `aria-expanded`) opens the drawer with focus inside and Orders marked current; Escape closes and returns focus to Menu; tapping a link navigates, closes and returns focus |
| Server render | Every new part renders with `react-dom/server`; only `--tree-item-level`, `--table-row-level`, `display` inline; no runnable `javascript:` URL |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| SiteFooter | Standing alone, its column titles were h3 straight after the page's h1 (heading-order) | h2 alone, h3 inside Closing |
| a11y sweep | Crashed when Storybook's addon was still running axe | Waits and retries |
| Table | On touch screens the 44 px row toggle and its label broke onto two lines in a narrow column | A cell holding a RowToggle does not wrap; the table's frame scrolls |
| SideNav, Table rows | A `javascript:` href ran on a click delivered to the row (security finding 1) | `safeHref` |
| Stories | Avatar initials inside an IconButton labelled "Account" (label-in-name); a sentence missing a word | An icon; rewritten |

## Notes for consumers
- An `Avatar` with initials inside an `IconButton` shows text that is not in the button's name;
  use an icon, or put the person's name in the label ("Account, Dana Reyes").
- A detail row needs the package's `Column` (or a `RowToggle`) in the table to learn its width.

## Not covered
Safari, Firefox, real touch devices, screen readers, right-to-left, and a real Next.js app (v1 ran
one; wave 1 adds no entry point).
