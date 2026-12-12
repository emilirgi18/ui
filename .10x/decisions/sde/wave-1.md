# SDE: wave-1

**Date:** 2026-12-12

## W0 spike: detail rows (ADR-010) — preferred form works
Run in a throwaway Vitest file (deleted) against react-aria-components 1.23.0:
- A wrapper component returning a fragment of two RAC `Row`s inside a dynamic `TableBody` builds
  into the collection: both rows render, keys stay unique (`a`, `a:detail`).
- `defaultExpandedKeys` on the first render works (state in a context above `Table`).
- Arrow Down moves from the row into its detail row and on to the next row.
- **`colSpan` must equal the column count exactly.** Too many or too few throws "Cell count must
  match column count". The count is not available where the collection is built, so the table
  keeps it in its expand context: the package's `Column` reports `collection.columnCount` from
  `TableStateContext` in a layout effect (header content renders in the real table), and
  `RowToggle` does the same. Detail rows render only once the count is known (one synchronous
  re-render before paint).
- The detail cell is in column 0, so React Aria gives it `role="rowheader"` when column 0 is the
  row header. Accepted: the detail row's header is its content.
- React Aria owns each row's DOM id, so `aria-controls` on `RowToggle` points at a `div` with our
  own id inside the detail cell.

Decision: the preferred form (`Row detail`) is built; `RowDetail` is not needed.
