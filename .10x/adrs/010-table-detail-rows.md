# ADR-010: Table detail rows on React Aria's public API

**Status:** Accepted
**Date:** 2026-12-12
**Feature:** wave-1
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The owner wants table rows that open to show more. React Aria 1.23's `Row` reports `isExpanded`
and `hasChildItems`, but the switch that turns a table into a tree table (`treeColumn`,
`expandedKeys` on `Table`) is only in its private implementation, not its public types. Its
public `Cell` has `colSpan`.

## Decision
- **Detail rows, not child rows.** An open row shows one more row under it: a single cell spanning
  every column, holding whatever the page passes.
- **API:** `Table` takes `expandedKeys`, `defaultExpandedKeys` and `onExpandedChange` and shares them
  through a context. `Row` takes `detail`. `RowToggle`, placed in a cell, is the button that opens
  its row (`aria-expanded`, `aria-controls` on the detail row).
- **Preferred form:** `Row` renders the detail row itself, so sorting keeps the pair together.
  **Fallback**, if React Aria's collection cannot build two rows from one wrapper: the page renders
  `<RowDetail id={…}>` right after `<Row>`. The first wave 1 task is a spike that picks one; the
  result goes in `decisions/sde/wave-1.md`.
- The detail row cannot be selected or acted on.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| React Aria tree rows through private props | Native treegrid keyboard (Left and Right open rows) | Private API: any patch can break it | Breaks the pinned-minor promise |
| A disclosure inside the cell (the detail inside the same row) | No extra row | The detail is squeezed into one column; screen readers read it as cell text | Wrong layout for real details |
| A Drawer with the row's details | Uses Drawer as is | Leaves the table; no comparison between rows | A different pattern, fine for apps to compose themselves |

## Consequences
### Positive
- Public API only; a React Aria patch cannot break it.
- Works with sorting, links and row actions as they are.
### Negative
- No tree table (nested child rows) until React Aria makes it public.
### Risks
- The column count for `colSpan` must come from the table's state; the spike confirms it.

## Dependencies
- React Aria `~1.23` (pinned). Revisit when tree rows become public.
