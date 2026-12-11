# ADR-001: React Aria Components as the behaviour base

**Status:** Accepted
**Date:** 2026-12-11
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The package must cover what MUI or antd cover (inputs, selects, dialogs, menus, tabs, tooltips,
toasts, tables) at WAI-ARIA quality, in light and dark, for any brand. Keyboard handling, focus
management, overlay positioning, scroll locking, typeahead and screen-reader announcements are
the expensive, error-prone part. The owner chose React Aria in brainstorming.

## Decision
Every interactive component wraps a `react-aria-components` (RAC) component, version `~1.23`
(minor pinned, patch free). Our code adds only:
- the class names (Tailwind against our tokens), styled through RAC's state attributes
  (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-selected`, `data-disabled`,
  `data-invalid`, `data-entering`, `data-exiting`, `data-placement`);
- a `data-slot` attribute naming the part (`button`, `field-label`, `menu-item`) for motion CSS
  and for consumers' own styling;
- composition: Field = Label + control + Description + FieldError in one component.
Prop names follow RAC (`isDisabled`, `onPress`, `selectedKey`, `isOpen`), so its docs apply.
Static components (Badge, Card, Skeleton, layout, type) are plain elements with no RAC import.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Radix UI primitives | Popular, shadcn ecosystem, small per-part packages | Fewer components (no date or table base), less complete i18n and mobile press handling | Owner chose React Aria; RAC also covers v2's Combobox, DatePicker and Table |
| Ariakit | Small, flexible | Smaller community, fewer ready components | Less coverage for v2 |
| Base UI (MUI) | Modern, unstyled | Younger API | Less proven than RAC at the time of writing |
| Own behaviour code | No dependency | Months of work to reach WAI-ARIA parity; endless edge cases | Not where the value is |

## Consequences
### Positive
- Accessibility, focus, keyboard, RTL, touch and virtual-cursor behaviour come tested.
- v2 components (Combobox, DatePicker, Table) have the same base.
### Negative
- RAC's prop names differ from DOM names (`onPress`, `isDisabled`), a learning step for users.
- RAC adds weight (shared `@react-aria/*` internals). Tree-shaking keeps unused components out.
### Risks
- A RAC minor changes styling attributes → pinned minor, Renovate-style manual upgrades with the
  full test suite and Storybook review.

## Dependencies
- Constrains ADR-004 (motion keys on RAC state attributes) and ADR-005 (tests drive RAC with
  Testing Library's user-event).
