# Architect: wave-3

**Date:** 2026-12-13 · **ADRs:** 013 · **Spec:** `.10x/specs/2026-12-13-wave-3-design.md`

## Components and boundaries
```
src/
├─ data/        Card.tsx (+ variant, CardHeader, CardFooter) · LinkCard.tsx (+ variant)
│               + StatCard.tsx · ProfileCard.tsx · SettingsCard.tsx · ListCard.tsx (+ a client row link)
│               Table.tsx (+ density)
├─ navigation/  AppShell.tsx (+ collapsible, collapsed, navVariant, placement context)
│               SideNav.tsx (+ strip, header/footer slots) · Tabs.tsx (+ variant)
│               + PageHeader.tsx · current.ts (currentItemId, moved from BottomNav)
├─ forms/       + SettingsSection.tsx · SaveBar.tsx
├─ feedback/    EmptyState.tsx (+ size)
└─ styles/      tokens.css (+ nav-strip variant) · motion.css (+ column width, SaveBar, card looks)
```
- New edge: `navigation → overlays/Tooltip.js` (ADR-013). `data` cards use `foundations` only
  (Heading, Text, TextLink, IconTile) and `data` (Card, Stat, Avatar).

## Data flow
- **Collapse:** `AppShell` state (`useControlledState`: `collapsed` / `defaultCollapsed` /
  `onCollapsedChange`) → `AppShellContext.collapsed` and `toggleCollapsed`; the sidebar column gets
  `data-collapsible` and `data-collapsed`; grid columns from the attributes (CSS). The toggle
  button sits at the column's foot with `aria-expanded` and `aria-controls`.
- **Strip state for JavaScript:** SideNav (sidebar placement only) reads `collapsed` and, when
  collapsible, a `(min-width: 768px) and (max-width: 1023.98px)` media query through
  `useSyncExternalStore` (server snapshot: false) → tooltips on or off.
- **PageHeader tabs:** `tabs` + `currentHref` → `currentItemId` (pure) → `aria-current`.
- **SaveBar:** `dirty` → `data-shown`, `inert`; a live region announces once on false → true.
  Save: `type="submit" form={formId}` or `onSave`.
- **Card padding:** `padding` → classes that set `--card-pad`; CardHeader and CardFooter use it for
  edge-to-edge lines.

## Failure modes
| Failure | Effect | Handling |
|---|---|---|
| App passes `collapsed` from storage after mount | One frame of the full menu | README: keep it in a cookie; behaviour is otherwise correct |
| Tooltip can't attach to the tree item's link | Strip names only for screen readers | Spike; fallback wraps the icon |
| An item without an icon in the strip | Nothing to show | Its first letter in a tile |
| SaveBar used outside AppShell | No BottomNav offset | Variable defaults to 0 |
| Nested current item in the strip | Parent not marked | Parent marked when a child is current (as today's ancestor logic) |
