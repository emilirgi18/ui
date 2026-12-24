# Engineering Manager: wave-12

**Date:** 2026-12-24 · **Spec:** `.10x/specs/2026-12-24-wave-12-design.md` · **ADR:** ADR-023

The owner approved the spec ("Spec is a go"): the batches run one after another, each recorded and
committed. The owner is asked only if `/charts` would pass 60 kB brotli, and for merging and pushing.

## Plan: W0–W6
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 Colour tokens: categorical, sequential, diverging, muted, light and dark, through the dataviz validator and the contrast script | — |
| | T0.2 Width-free geometry: percentages, a stretched nested SVG with non-scaling strokes, nested SVGs at a percentage, container-query tick thinning; Chromium and Firefox at 320, 390, 1440 and 200% text | — |
| | T0.3 Time ticks in a zone across daylight saving (Europe/Tallinn, America/New_York); Node 22 against Chromium and Firefox for the default formats | — |
| | T0.4 The plot's role and keys: the accessibility tree in Chromium and Firefox, axe | — |
| | T0.5 Canvas against SVG at 5k, 50k and 200k points; thinning | — |
| W1 Core | T1.1 `core/`: scales, ticks, time, format, rows, rebase, text, summary, csv; unit tests | T0.3 |
| | T1.2 Tokens in `tokens.css`, contrast pairs, the `charts` entry, ESLint layer rule, size lines | T0.1 |
| | T1.3 The frame: layer reading, scales, axes, grid, legend, table view, width measuring | T0.2, T1.1 |
| | T1.4 Readout and keys, live region | T0.4, T1.3 |
| | T1.5 `Bars` (grouped) and `Line`; BarChart, LineChart, Sparkline | T1.3 |
| | T1.6 Tests, stories, server render; sizes | T1.1–T1.5 |
| W2 Bars, lines, areas | T2.1 `stack.ts`; stacked, percent, diverging, horizontal bars | — |
| | T2.2 `Area`, AreaChart (stacked, 100%); step and smooth lines; `Band`, `ReferenceLine`; combo | — |
| | T2.3 SegmentedBar, BulletChart, DumbbellChart | — |
| | T2.4 Tests, stories, server render; sizes | T2.1–T2.3 |
| W3 Parts and spread | T3.1 `Arcs`; PieChart, DonutChart | — |
| | T3.2 `Points`, `nearest.ts`; ScatterChart with bubbles and trend | — |
| | T3.3 `bins.ts`, `stats.ts`; Histogram, BoxPlot, StripPlot | — |
| | T3.4 Tests, stories, server render; sizes | T3.1–T3.3 |
| W4 Grids and flows | T4.1 `Cells`; Heatmap, CalendarHeatmap | — |
| | T4.2 WaterfallChart, FunnelChart | — |
| | T4.3 SmallMultiples | — |
| | T4.4 Tests, stories, server render; sizes | T4.1–T4.3 |
| W5 Live and large | T5.1 `useRollingData`; `live` with Pause | — |
| | T5.2 `thin.ts`; the canvas renderer for Line, Area, Points | T0.5 |
| | T5.3 Tests, the 50k and live harness runs; sizes | T5.1, T5.2 |
| W6 Release prep | T6.1 README Charts section, the changeset, ADR-023 built update | all |
| | T6.2 Full checks: `npm run check`, a11y sweep, geometry against `main`, harness (no script, hydration, Firefox) | all |

## Risks and order
The core first: every later batch is layers and ready-mades over it. Each batch ends with
`npm run check` green and a commit. Sizes measured after every batch against the 60 kB line.
