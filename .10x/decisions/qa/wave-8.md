# QA: wave-8

**Date:** 2026-12-21 · **Verdict:** Pass (report: `reviews/2026-12-21-wave-8-qa-report.md`)

## Strategy
Risk first. Wave 8 adds parts people work in all day (tables, lists, forms), so the weight is on:
what a form posts (files, tags, colours, every wizard step), what a server sends before the page
runs (long lists must not ship a thousand positioned rows), whether every drag has a keyboard way
and a press way, phones and 200% text, and that the 13 new parts change nothing for apps that
don't use them (geometry against `main`, existing tests untouched, size lines).

- **Behaviour, in jsdom:** 118 new tests (560 in all; existing tests only gained lines, none
  changed or removed). FileUpload 15 (accept by type and extension, size, count, duplicates,
  refusals in words, the hidden input's files, drops and pastes, native required, previews freed),
  TagInput 12, ColorField 9, Wizard with ProgressList 10, ListView with `reorderItems` and
  `moveTreeItems` 14, Tree 5, DataTable 12 (sorting, the search with accents, the count, select
  all, manual modes, the width menu), Sheet with HoverCard 8, the More menu 7, the inspector 11,
  the React Hook Form adapter 8, and the server-render blocks.
- **Regression checks that fail on the old code:** the More menu's toggle (flipped twice), the
  inspector hiding on a narrow screen and coming back when wide, the adapter's focus on the first
  error and its blur for parts without `onBlur`, row links fed `javascript:` (fails without
  `safeHref`), and an inspector width that isn't a number.
- **Server render:** every new part with `renderToString`; inline styles only those the README
  lists; long views send their first screen (11 rows for a 440px list, 12 `<tr>` for a 480px
  table); `javascript:` fed to the new rows' links.
- **Real browser, Chromium 149:** each batch checked by hand in Storybook (SDE notes W1–W4): files
  refused in words, tags pasted as three, hex typed short, wizard steps and the folded step list;
  pointer and keyboard reordering, the press menus, a move out of a folder, load more with the
  header held, width drag and menu; the More menu at 600, 360 and 240px; hover cards; sheets at
  their stops and inside 320px; the inspector's column, drag, menu, hiding and sheet; the order
  form with React Hook Form (seven messages, focus in Name, typed values sent).
- **Sweeps (W5):** the 13 new stories at 320, 390 and 1440, and at 390 and 1440 with 200% text
  (65 views in Chromium); at 320, 390 and 1440 in Firefox 162 headless (39 views): no sideways
  scroll, nothing past the edge, no console errors but the test server's missing favicon.
- **The project's story sweep** (`npm run a11y`, as CI runs it): 170 stories × light and dark, 0
  violations; the four browser guards silent.
- **Geometry against `main` (`4f4b643`):** 157 shared stories × 390, 820, 1440 (471 views), all
  identical.
- **Long lists:** the long DataTable story loaded to 1,000 rows by scrolling (`aria-rowcount`
  1001); the page never held more than 18 rows (the bar was under 60).

## Quality gates
`npm run check` green at every commit and after the review fixes: 560 tests; check-dist 77 client
and 94 server-safe modules, `react-hook-form` only in `dist/react-hook-form`. Sizes: app set 197.52
of 200 (inside the owner's 210), app frame 71.15 of 74 (owner), Toolbar without actions 19.8 of 22,
FileUpload 42.44 of 45, ColorField 56.55 of 60, TagInput 68.53 of 72, Wizard with ProgressList
44.02 of 47, ListView 90.55 of 93, Tree 84.61 of 88, DataTable 112.25 of 115, the adapter entry
112.91 of 116; every older line unchanged. No new tokens or contrast pairs.

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | DataTable | In a grid or flex parent it widened the page instead of scrolling in its frame (1024) | Fixed: the frame is `min-w-0` |
| 2 | DataTable | The width menu didn't redraw a virtual table in Chromium | Fixed: start, update and end the resize as a drag does |
| 3 | Toolbar More menu | A toggle flipped twice (React Aria sends both events); Italic stayed off | Fixed, test fails on the old code |
| 4 | Toolbar | A plain Toolbar grew from 20 to 58 kB with the menu inside it | Fixed: `ToolbarAction` carries the menu; own size line |
| 5 | AppShell inspector | Open at load on a phone, it covered the page; closing it lost the saved choice | Fixed: it hides and comes back at 1280px; tests |
| 6 | Sheet | A top sheet's grab bar was on its top edge | Fixed: on the edge you swipe |
| 7 | HoverCard | React Aria's trigger styles weren't in the CSP list | Listed in the README; pinned by the server test |
| 8 | Toolbar More story | Scrolled sideways at 390: its boxes were grid items that don't shrink | Fixed in the story; README tells apps (`min-w-0`) |
| 9 | AppShell inspector | A width that isn't a number (a bad cookie) wrote `NaNpx` | Fixed: 320px; test fails on the old code |
| 10 | Row links | ListView, Tree and DataTable links had no `javascript:` test | Test added (security review) |
| 11 | Budgets | App set 197.56 over 192; app frame 71.19 over 65 | Lines 200 (within the owner's 210) and 74 (owner) |

## Known, not fixed
- AppShell brings the inspector's Sheet and press menu even when an app gives no `inspector`
  (about 8 kB on the app frame; ADR-018).
- An overflow toolbar folds only to the width its box gives it; in a grid or flex row that box
  needs `min-w-0` (README), as React Spectrum's ActionGroup.
- Wizard's hidden panels stay mounted, so their fields' effects run while hidden (ADR-018).
- A form with an empty file field posts one empty entry, as every browser does (README).

## Not covered
Safari and iOS, real touch devices (swiping a sheet, touch drag), files dragged from the desktop in
a real browser (jsdom with a mocked `DataTransfer`; Choose files and paste checked), browsers
without the `DataTransfer` constructor, screen readers (VoiceOver, NVDA, TalkBack) on drag and
drop, trees and long tables, right-to-left, axe in Firefox, and a real upload endpoint.
