# Senior Engineer: wave-12

**Date:** 2026-12-24 · **ADR:** ADR-023

## Approach per area
- **Scales** map a value to a fraction (x) or pixels (y): `linear` and `log` with nice domains;
  `band` and `point` over categories with padding; `time` over epoch milliseconds. Each has
  `ticks(count)` and `invert` for the pointer.
- **Nice ticks:** step = 1, 2 or 5 × 10^k nearest to range / count; float noise rounded away by
  working in integers of the step.
- **Time ticks:** pick the step (seconds to years) from the span / count, then walk calendar steps
  with `ZonedDateTime.add` in the chart's zone, so a day is a calendar day across daylight saving.
  Labels from `Intl.DateTimeFormat` with the zone and the coarsest unit that changes.
- **Rows:** accessors from a field name or a function; wide (`y: ['a', 'b']`) and long (`seriesBy`)
  give the same `Series[]` (key, label, slot, points with x, y, row index). Types decided by the
  first non-null x. Gaps as `null`.
- **Text widths:** a per-character table in ems (narrow, normal, wide, digits tabular) times the
  font size, rounded up; used for the y gutter, label fit and tick thinning.
- **Frame:** `readLayers(children)` flattens fragments, resolves lazy types (`$$typeof` lazy:
  `_init(_payload)`), and returns `{ element, descriptor }`. The frame's render: prepare all, build
  scales, provide context, render children. Width state starts at the `width` prop; a
  ResizeObserver on the plot sets it once the script runs.
- **SVG structure:** `<figure>` → caption → legend → a flex row [y gutter SVG | plot area (the
  focusable div holding the plot SVG, the canvas and the readout)] → the table view. The plot SVG:
  grid, then layers in order, then the x axis, then the cursor's outline.
- **Bars:** a rect with `rx` and a square patch at the base (a 4px round data end with a square
  baseline), inside a nested SVG at the bar's percentage for the pixel thickness.
- **Lines:** in the stretched nested SVG (`viewBox="0 0 1000 H"`); monotone cubic for `smooth`;
  points as circles at percentages.
- **Keys:** a cursor `{ series, index }` over the layers' readout targets ordered by x; arrows,
  Home/End, Page Up/Down; Escape hides. The live region text is debounced 150 ms.
- **Canvas:** a 2D context sized to the plot × device pixel ratio; draws the same fractions × width;
  colours from computed style; redraws on resize, data, theme (a MutationObserver on `html`'s class
  and `data-theme`, and the colour-scheme media query).
- **Tests:** pure modules by worked examples; components with Testing Library (keys, readout,
  table, legend); server render with `renderToString` (no `style=`, twice identical, bad rows).
