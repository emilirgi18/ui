# Architect: wave-2

**Date:** 2026-12-12 · **ADRs:** 012 · **Spec:** `.10x/specs/2026-12-12-wave-2-design.md`

## Components and boundaries
```
src/
├─ foundations/  + Kbd.tsx · ToggleButton.tsx · Toolbar.tsx (Toolbar, ToolbarGroup, ToolbarSeparator)
├─ forms/        + ComboBox.tsx · NumberField.tsx · Slider.tsx (Slider, RangeSlider) · SegmentedControl.tsx
├─ overlays/     + CommandPalette.tsx (CommandPalette, CommandPaletteTrigger)
├─ navigation/   + BottomNav.tsx · AppShell.tsx (+ bottomNav slot)
├─ feedback/     + Meter.tsx
├─ data/         + Stat.tsx · TagGroup.tsx (TagGroup, Tag) · Table.tsx (+ TableFooter)
└─ site/         + ActionBar.tsx · hours.ts + Hours.tsx · FeatureGrid, LogoRow, Steps, Pricing,
                   ComparisonTable, Quote, PeopleRow, PhotoPair, PhotoBand, AppFrame, FAQ (.tsx)
```
- Edges unchanged (ADR-009), now a lint rule (ADR-012): `forms|navigation → overlays/Popover`
  (with `overlays/styles`), `navigation → overlays/Drawer` (in `overlays/Dialog`).
- `site/` may import every app folder. `lib/` gains `platform.ts` (is this an Apple device) and
  icons (`PlusIcon`, `ArrowUpIcon`, `ArrowDownIcon`).

## Data flow
- **ActionBar:** `watch` selector → on mount, `querySelectorAll` and one `IntersectionObserver`;
  `shown = none intersecting` (no `watch`: always shown). `shown` drives `data-shown` and `inert`.
  CSS shows it under 768px only. A spacer `div` of the bar's height sits where it is placed.
- **BottomNav:** `items` + `currentHref` → `currentId` by the longest path-segment match (a pure
  function). `more` reads `AppShellContext.openNav`. AppShell, given `bottomNav`, renders it after
  `main` and pads `main` under 768px.
- **SegmentedControl:** `selectedKey` (controlled or not) ↔ `ToggleButtonGroup`'s
  `selectedKeys` as a one-item set; `disallowEmptySelection`.
- **CommandPalette:** `isOpen` (controlled or not) and `inputValue` (controlled or not). Filter:
  `useFilter({ sensitivity: 'base' }).contains` over label plus keywords, unless `filter={null}`.
  An item with `href` navigates through React Aria's router; `onAction` runs, then the palette
  closes and clears.
- **ComboBox, NumberField, Slider, RangeSlider, TagGroup, Meter, Toolbar, ToggleButton,
  TableFooter:** React Aria's state, controlled or not; we add looks, labels and slots.
- **Hours:** props → `hours.ts` (`dayRows(week, firstDay)`, `statusAt(week, special, timeZone,
  now)`) → the table on the server; `useNow(60_000)` (null on the server) → the status line and
  today's mark on the client.
- **Blocks:** props in, markup out. No state.

## Failure modes
| Failure | Effect | Guard |
|---|---|---|
| ActionBar's watched element renders after the bar mounts | The bar stays shown over the hero | Docs: render the watched element in the same page tree; the observer re-runs when `watch` changes |
| The phone keyboard pushes a fixed bar over the field being typed in | A field is covered | Story at 390 with a focused field; hide while a text field has focus if it happens |
| Two modals: palette over a Dialog or Drawer | Shortcut opens a second modal | Ignored while focus is inside another dialog |
| `SelectionIndicator` writes inline styles or changes in a patch | CSP note wrong; pill breaks | Spike lists its output; tests check attributes; CSS fallback |
| `TableFooter` conflicts with detail rows' collection | Footer missing or doubled | Spike first |
| Time zone missing or invalid | Status throws | `statusAt` catches `RangeError` and returns no status; the week still shows |
| A block nested in a `Section` brings its own h2 | Heading order breaks | Blocks have no h2 by type (`titleLevel` 3 or 4) and axe heading-order in stories |
| PhotoBand's bleed causes sideways scroll with classic scrollbars | Page scrolls sideways | Bleed by the wrap's own gutter math, not `100vw`; the 390 and 1440 stories checked for overflow |

## Trade-offs taken
- Blocks inside Section over whole sections (ADR-012): one frame, simpler blocks.
- Client-only Hours status over server status: correctness over showing it without JavaScript.
- No new edges: a few duplicated classes (BottomNav's count, the palette's input) over coupling.
