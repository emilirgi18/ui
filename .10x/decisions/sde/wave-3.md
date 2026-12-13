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
