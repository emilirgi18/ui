# SDE: wave-3

**Date:** 2026-12-13 · **Branch:** `wave-3`

## W0
- **T0.1:** the lint rule allows `navigation → overlays/Tooltip.js` (ADR-013). `currentItemId`
  moved to `navigation/current.ts`; BottomNav imports it and re-exports it, so its tests and any
  import from the module keep working.
- **T0.2 spike** (scratch tests, deleted):
  | Question | Answer |
  |---|---|
  | `TooltipTrigger` around the tree item's `Link` | Keyboard focus opens it, the link keeps its name and `aria-current`. But a group row (no `href`) takes focus on the row itself, so a trigger inside it never opens |
  | One tooltip for the whole strip | Works: a standalone `Tooltip` anchored (`triggerRef`) to whichever row is hovered or focused, found by delegation on the `<nav>` (`focus`, `pointerover`, Escape). Link rows and group rows alike; no `aria-describedby` (the name is already in the row) |
  | Standalone `Tooltip` in React Aria 1.23 | Crashes outside `TooltipTrigger`: its inner part reads the trigger's state from context even when `isOpen` is passed. Workaround: provide `TooltipTriggerStateContext` (public export) with our own four-member state. It goes into an `AnchoredTooltip` in `overlays/Tooltip.tsx`, so `navigation` still imports only `Tooltip.js`; a test pins it |
  | Column width transition, card padding variable | CSS only; checked in Chromium when built (W1, W3) |
- **Decision from the spike:** the strip uses one `AnchoredTooltip` (hover after 300ms, keyboard
  focus at once, Escape and leaving close it) instead of a trigger per item. The fallback in the
  spec (a trigger around the icon only) is not needed.

## W1 (built)
- `Card` and `LinkCard` take `variant` (`outline` default, `filled`, `raised`); `padding` now sets
  `--card-pad` by a class and pads with it, so `CardHeader`, `CardFooter` and ListCard's rows line
  up at every size (checked in Chromium: the footer runs to the border at sm, md and lg).
- `StatCard`, `ProfileCard` (`stacked`, `row`), `SettingsCard`, `ListCard`; ListCard's row link is
  a client module (`ListCardRow.tsx`) so `ListCard.tsx` stays server-safe.
  - **Deviation:** a linked card's hover keeps today's lift and shadow in every look; `filled`
    shows a stronger line on hover instead of a darker ground (no token sits between `surface-2`
    and `line` for text).
  - **Deviation:** a danger `SettingsCard` always sits on the surface ground: danger text on
    `surface-2` is 4.32:1 in dark (the contrast checker failed it). `variant="filled"` with
    `tone="danger"` renders as `outline`.
  - **Added:** the four ready-made cards take `padding`, as Card does.

## W2 (built)
- `Tabs variant="pills"`: a context from `Tabs` gives `TabList` and `Tab` the look; pills drop the
  list's line and the bar, and the chosen tab sits on `surface-2` (36px, 44px on touch).
- `Table density="compact"`: the table carries `data-density`; header 36px, cells 8px (checked in
  Chromium: header 36px and rows 43px, against 44px and 51px at the default).
- `EmptyState size`: `compact` (in a card or table: small icon, small text), `default` (today's),
  `page` (fills most of the main area, the heading at h3 size).
