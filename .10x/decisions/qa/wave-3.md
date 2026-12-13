# QA: wave-3

**Date:** 2026-12-13 · **Verdict:** Pass (report: `reviews/2026-12-13-wave-3-qa-report.md`)

## Strategy
- **Behaviour, in jsdom:** each new part has tests for its keyboard path, its ARIA state and an axe
  pass. 36 new tests (217 in all): cards 6, Tabs pills, Table density and EmptyState sizes 6, the
  folding menu and its tooltip 12 (`matchMedia` faked per screen width), PageHeader 3, settings 4,
  server render 5. Every earlier test passes unchanged.
- **Real browser, every story:** the axe sweep on 89 stories in light and dark.
- **Focus rings, in Chromium:** every keyboard stop in the 11 new stories, with React Aria's focus
  attributes set: each new control draws its ring (the switches draw theirs on the track; the
  tree's chevron stays out of the tab order, as since wave 1).
- **Geometry against `main`:** Storybook built from `main` and from `wave-3`, served side by side;
  every slot and landmark of all 74 existing stories measured at 390, 820 and 1440 (222 pairs).
  Every default looks as it did: the only differences were the indeterminate progress bar (an
  animation caught at a different moment) and SideNav's box, fixed (bug 7).
- **Pointer, keyboard and phone, in Chromium:** the menu at 1280 full and folded (width
  transition, strip details, the tooltip after its wait and centred on the row), 900 inset (the
  strip without folding, the header's menu button), 375 (as before); PageHeader's tab row at 375;
  SaveBar above BottomNav at 375; card looks in light and dark; the compact table's row heights.
- **Server render:** every wave 3 part, with `javascript:` fed to every new link prop.

## Quality gates
`npm run check:full` green before each commit that ships code. New budgets: ready-made cards
24 kB (20.85), PageHeader + SettingsSection + SaveBar 26 kB (22.56). The app frame is 62.81 kB of
65 kB (Tooltip's code joined it, as ADR-013 expected).

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | SideNav (since wave 1) | A row's name ran its label and badge together ("Orders3") | Fixed in W3 (a space between them), test |
| 2 | SideNav strip | Escape didn't close the tooltip: the tree stops Escape from bubbling | Fixed in W3 (caught in the capture phase), test |
| 3 | PageHeader | A count of one was read "1 items" | Fixed in W4, test |
| 4 | SaveBar | Marked `"use client"` though it only renders Button (check-dist) | Fixed in W4 |
| 5 | Card `filled` | Status and action text on the translucent tint fell under 4.5:1 (light on the page: success 4.34; dark on a surface: danger 4.32) | Fixed in W5: a fixed base under the tint, checker pairs per mode; the W1 danger-card workaround removed |
| 6 | README (wave 2) | A broken code fence ran the CommandPalette example into the next paragraph | Fixed in W5 |
| 7 | SideNav | Its box filled the sidebar column in every app (for the footer), a change on upgrade | Fixed in W5: only with a footer; test, geometry recheck |
| 8 | SideNav strip | The tooltip's hover timer wasn't cleared on unmount | Fixed in W5 |

## Not covered
Safari, Firefox, real touch devices, screen readers (VoiceOver, NVDA), right-to-left (the strip's
tooltip placement), a real Next.js app reading the menu's cookie on the server, and the width
transition's frames (the hidden browser pane throttles animation frames; the end state and the
transition property were checked).
