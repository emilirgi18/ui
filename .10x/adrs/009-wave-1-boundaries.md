# ADR-009: Wave 1 boundaries: Disclosure in foundations, navigation may use Drawer

**Status:** Accepted
**Date:** 2026-12-12
**Feature:** wave-1
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The component folders (`forms`, `overlays`, `navigation`, `feedback`, `data`) import from
`foundations` and `lib` only, plus one allowed edge: `forms|navigation → overlays/Popover`. Wave 1
adds parts that cross folders:
- `NavMenu` (navigation) and the SiteHeader sheet (site) need the same disclosure behaviour.
- `AppShell` puts the sidebar in a `Drawer` (overlays) under 1024px.
- `AppHeader` shows a menu button only when an `AppShell` around it has a drawer to open.

## Decision
- **`Disclosure` and `DisclosureGroup` live in `foundations`.** They are general content parts, like
  Button; any folder may use them.
- **A second allowed edge: `navigation → overlays/Drawer`**, for `AppShell` only. The list of
  allowed edges becomes `forms|navigation → overlays/Popover` and `navigation → overlays/Drawer`.
- **The shell context lives in `navigation/`** (`AppShellContext`, in `AppShell.tsx`). `AppHeader`
  reads it; `AppShell` provides it. Nothing imports upward.
- **`AppHeader` takes its actions as a slot** (`actions: ReactNode`), so it never imports
  `DropdownMenu`; the app composes its own user menu.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A new `shell/` folder above the component folders, allowed to import any of them | No new edge between component folders | A folder and a layer for one component | More structure than one component needs |
| AppShell renders its own off-canvas panel without Drawer | No new edge | Re-implements focus trap, Escape and focus return that Drawer already has | Duplicates tested behaviour |
| Disclosure in `navigation` | Near its first user | `site` and later `data` parts would import navigation for a content part | Wrong home for a general part |

## Consequences
### Positive
- Every wave 1 part composes tested pieces; no focus or dismissal logic is written twice.
### Negative
- The import rule has two exceptions now, not one. Both point into `overlays`, never sideways
  between other folders.
### Risks
- More edges may be asked for later. A third edge needs its own ADR.

## Dependencies
- Amends the boundary list in `decisions/architect/ui-package.md`.
