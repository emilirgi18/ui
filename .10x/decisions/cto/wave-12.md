# CTO: wave-12

**Date:** 2026-12-24 · **Spec:** `.10x/specs/2026-12-24-wave-12-design.md` (approved 2026-12-24,
"Spec is a go")

## Problem
Apps built on the package show numbers as tables and stat cards only. Each app that needs a chart
adds a chart library of its own: a second look, often 100 kB or more, client-only drawing, inline
styles that break a strict CSP, and access left to the app (no table view, no keyboard, colour as the
only way to tell series apart).

## Build or buy
| Option | Verdict |
|---|---|
| Recharts | No. Well over 100 kB, draws only in the browser, writes inline styles, its own look. |
| visx, Nivo, Victory | No. Several packages each; Nivo and Victory bring their own look and animation; none gives a table view or keyboard model. |
| ECharts, Highcharts, Chart.js | No. Canvas-first or large; Highcharts needs a licence for commercial use; config objects outside JSX. |
| d3's scale and shape modules, our own drawing | Considered (owner chose against): about 20 kB and eight packages to download; time ticks only in the browser's zone or UTC. |
| **Our own SVG, scales and shapes in the package, `@internationalized/date` (installed) for time** | **Yes (owner).** No new dependency, drawn on the server, colours as tokens and classes, time axes in the app's zone, access built in. |

## Tech direction
- Its own entry, `@emilirgi/ui/charts`, in a new `src/charts` folder that imports `foundations` and
  `lib` only; nothing imports it. The main entry's app set moves only by the chart colour tokens.
- A core frame with layers (owner); every named chart a ready-made on it.
- Live updates and a canvas renderer past 5,000 marks (owner); everything else SVG.
- Size: each group its own line; the owner is asked before `/charts` passes 60 kB brotli.
- No fetch, no storage, no cookies, no new dependency, no animation, no two y-axes (`index` instead,
  owner).

## Risks I'd watch
Scope (the largest wave so far: the core first, batches, the owner may stop after any); time ticks
across daylight saving; text measured without a DOM; canvas speed in Firefox.
