# QA report: @emilirgi/ui wave 8

**Date:** 2026-12-21 · **Branch:** wave-8 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint, format | Pass (the layer rule: only `src/react-hook-form` imports `react-hook-form`) |
| Tests | 560 passed (442 before, only lines added; 118 for wave 8) |
| Contrast (tokens, light and dark) | Pass; no new pairs |
| check-dist | 77 client modules, 94 server-safe, exports complete (with `./react-hook-form`); `react-hook-form` only in `dist/react-hook-form` |
| publint / attw | Pass |
| Size (brotli) | App set 197.52 (200; the owner's ceiling 210), app frame 71.15 (74, owner), Toolbar without actions 19.8 (22), FileUpload 42.44 (45), ColorField 56.55 (60), TagInput 68.53 (72), Wizard + ProgressList 44.02 (47), ListView 90.55 (93), Tree 84.61 (88), DataTable 112.25 (115), React Hook Form adapter 112.91 (116); every older line unchanged |
| Storybook build | Pass (170 stories) |
| Story sweep (`a11y-stories.mjs`, as in CI) | 170 stories × light and dark: 0 violations; the four browser guards silent |
| Chromium 149, the 13 new stories | 320, 390, 1440 and 200% text at 390 and 1440 (65 views): no sideways scroll, nothing past the edge |
| Firefox 162 (headless) | The 13 new stories × 320, 390, 1440 (39 views): no sideways scroll, nothing past the edge, no console errors |
| Geometry against `main` (`4f4b643`) | 157 stories × 390, 820, 1440 (471 views): identical |
| Long lists | 1,000 rows loaded by scrolling; at most 18 rows in the page (bar: under 60) |
| Hand checks in Chromium | Every part, per batch (SDE notes W1–W4): posting, refusals, reordering by pointer, keyboard and press menu, width menus, the More menu, sheets at 320, the inspector, the React Hook Form order form |
| Server render | Every new part; inline styles only those the README lists; long views send their first screen; no runnable `javascript:` URL in the new rows' links |
| `npm audit --omit=dev` | 0 |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| DataTable | Widened the page in a grid or flex parent | Frame `min-w-0` |
| DataTable | Width menu didn't redraw a virtual table | Resize started, updated and ended as a drag |
| Toolbar More menu | A toggle flipped twice | Toggles run from the selection change only |
| Toolbar | Plain Toolbar 20 → 58 kB | `ToolbarAction` carries the menu |
| AppShell inspector | Covered a phone's page when open at load; lost the saved choice | Hides; returns at 1280px |
| Sheet | Top sheet's grab bar on the wrong edge | On the swiped edge |
| HoverCard | Trigger styles missing from the CSP list | Listed; pinned |
| Toolbar More story | Sideways at 390 | Story boxes `min-w-0`; README note |
| AppShell inspector | `NaNpx` from a width that isn't a number | Falls back to 320px |
| Row links | No `javascript:` test for the new rows | Test added |
| Budgets | App set 197.56 over 192; app frame 71.19 over 65 | 200 (within 210) and 74 (owner) |

## Known, not fixed
The inspector's code comes with AppShell; an overflow toolbar needs a box that can shrink; Wizard's
hidden panels stay mounted; browsers post one empty file entry (all in the README or ADR-018).

## Not covered
Safari and iOS, real touch devices, files dragged from the desktop in a real browser, browsers
without the `DataTransfer` constructor, screen readers, right-to-left, axe in Firefox, and a real
upload endpoint.
