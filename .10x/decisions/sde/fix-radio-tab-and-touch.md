# SDE: fix-radio-tab-and-touch

**Date:** 2026-12-25 · **Branch:** `fix-radio-tab-and-touch` (from `main` at `a90bfaa`, on the owner's
"Yes" to fixing the two leftovers before the recipes wave) · **Changeset:** patch,
`radio-tab-and-touch-buttons`

## The bugs
1. **Tab before the script.** React Aria's roving `tabindex` comes from the server: `0` on the
   server's choice, `-1` on every other radio. Once a visitor picked another radio before the script
   ran, Tab and Shift+Tab came back to the server's choice, no longer picked (Chromium and Firefox,
   checked), and an arrow key from there moved their choice to that radio's neighbour. `RadioGroup`,
   `TimeSlots`, `RatingInput` and `ProductHeader`'s options all did it. Left open in
   `fix-choices-before-script.md`.
2. **SearchField's Clear** was 36px on a touch screen (since wave 1), and so was **ComboBox's** open
   button. Wave 10's QA left it open, thinking a 44px button would move every search field's
   padding.

## What was built
- `lib/radio-tab.ts`: `tabStopBeforeScript(hydrated)`, a `render` for React Aria's radio label.
  Until hydrated it renders the label with the input's `tabindex` left out, so the browser's own
  rule applies: Tab enters the group on the radio checked now. The label's children keep their
  places and have no keys, so React keeps the same input when the script arrives (focus and choice
  stay); after it, `undefined`, and React Aria's label and roving tabindex as before. If React Aria
  stops nesting the input as `label > span > input`, the label renders as given.
- `Radio`, `TimeSlot`, `RatingInput`'s stars and both kinds of `ProductHeader` option pass it.
  `Radio` puts it before the app's props, so an app's own `render` still wins.
- `SearchField` and `ComboBox`: `pointer-coarse:right-0 pointer-coarse:size-11` on the button,
  `PasswordField`'s pattern from wave 11. The input is 44px tall with 44px of right padding, so the
  button fills the padding exactly: its icon stays at the same spot and no field moves.

## Choices
- **The `render` prop, not our own radio on `useRadio`:** React Aria Components does not export
  `useRadio`, and `react-aria` is not a dependency; adding one to change an attribute was not worth
  it. React Aria 1.23's `render` gets the label's props and children, so the input can be cloned
  without its `tabindex`.
- **Children spread as arguments, not `Children.map`:** `Children.map` gives children keys
  (`.0`, `.1`), and React would then mount a new input when the `render` goes away at hydration,
  losing focus.
- **No ADR:** no change of structure; the before-the-script pattern of the earlier fixes.

## Verified
- Tests: 8 added. `src/forms/choice-before-script.test.tsx` "Tab enters a radio group on the radio
  picked now" (RadioGroup, TimeSlots, RatingInput: no `tabindex` in the server's HTML, then React
  Aria's on the kept choice, on the same input element; a group the script draws first has React
  Aria's from the start); `src/site/before-script.test.tsx` the same for ProductHeader's swatches
  and sizes; `src/lib/radio-tab.test.tsx` 3 for the helper (its fallback included). The four
  hydration tests failed with the parts reverted.
- Chromium and a separate headless Firefox, a server-rendered RadioGroup: with no script, after
  picking Courier, Tab and Shift+Tab land on Courier (on `main`: on Post, unpicked) and the arrow
  keys move from there; with the script held back, the visitor picks and focuses Courier, then the
  script arrives: focus stays on the same input, React Aria's tabindex goes to Courier, the arrow
  keys work; no hydration warning in a development build.
- Touch, every story at 390 with a coarse pointer, `main` against the fix: the Clear and open
  buttons are 44px (10 stories no longer flagged), nothing new flagged. With a mouse they are 36px
  as before; screenshots at 390 identical.
- `npm run check`: 966 tests; check-dist 127 client, 180 server-safe modules (`radio-tab`); app set
  243.29 kB (line 244). `npm run a11y`: 275 stories × 2 themes, 0 violations. Geometry against
  `main` (825 views at 100% and at 200% text): identical but the live chart story's clock.

## Left as is
The touch check over every story (wider than earlier waves' checks of their own stories) still
flags controls under 44px that are on `main` too: tag Remove (36px), Toast's Undo (36×20),
SideNav's collapse chevron (24px), breadcrumb links (20px tall), SegmentedControl's segments
(40px), NumberField's steppers (42px), standalone text links (28px). Others it flags are parts of
a larger target (date segments, a 20px box in a 44px row). Not this fix's scope: a touch audit of
its own.
