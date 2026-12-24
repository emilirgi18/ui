# Architect: wave-12

**Date:** 2026-12-24 · **Spec:** approved · **ADR:** ADR-023

## Components and boundaries
- **`src/charts`** (new), exported as `@emilirgi/ui/charts` (`src/charts/index.ts`). Imports
  `foundations` (Button for Pause and Download CSV, Typography) and `lib`; nothing imports it.
- **`core/`** (pure, no React): `scale.ts` (linear, log, band, point, time; x to a fraction, y to
  pixels), `ticks.ts`, `time.ts` (calendar steps in a zone), `format.ts`, `rows.ts` (accessors,
  wide and long rows, types, aggregate, gaps, slots, "Other"), `rebase.ts` (`index`), `stack.ts`,
  `paths.ts`, `bins.ts`, `stats.ts` (quartiles, least squares), `thin.ts`, `nearest.ts`, `csv.ts`,
  `text.ts` (width estimates), `summary.ts`.
- **`frame/`** (client): `Chart.tsx`, `layers.ts` (reading children, lazy references), `context.ts`,
  axes and grid, `Legend.tsx`, `Readout.tsx`, `keys.ts` (the cursor), `TableView.tsx` (server-safe),
  `canvas.ts`, `labels.ts`.
- **`layers/`** (client): `Bars`, `Line`, `Area`, `Points`, `Cells`, `Arcs`, `ReferenceLine`, `Band`.
  Each exports a component that reads its prepared entry and a `chartLayer` descriptor.
- **Ready-mades** (server-safe composition): BarChart, LineChart, AreaChart, PieChart, DonutChart,
  BulletChart, DumbbellChart, ScatterChart, Histogram, BoxPlot, StripPlot, Heatmap,
  CalendarHeatmap, WaterfallChart, FunnelChart, SmallMultiples.
- **Server-safe on their own:** Sparkline, SegmentedBar (core only).
- **`useRollingData`** (client).

## Data flow
rows → `prepare` per layer (accessors, series, aggregate, gaps, `index`, stacking) → the frame's
scales (domains from every layer, nice ticks, the measured or given width) → marks (SVG, or canvas
past 5,000 in the browser) + legend + readout targets + table columns.

## Failure modes
| Failure | Behaviour |
|---|---|
| No rows, or no usable value | `empty` text in the plot's place; the table says "No data to show" |
| A value of the wrong type | A gap, in the drawing and the table |
| A series that can't be indexed | Left out of the drawing, named in a note, kept in the table |
| A child the frame can't read | Rendered as it is inside the plot; a development warning |
| More series than `maxSeries` | Folded into "Other" |
| Canvas unavailable | SVG, thinned |
| Width unknown (server, no ResizeObserver) | The `width` prop's decisions |
