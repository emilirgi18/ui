# SDE: wave-12

**Date:** 2026-12-24 · **Spec:** `.10x/specs/2026-12-24-wave-12-design.md` · **ADR:** ADR-023

## W0 spike (2026-12-24)
Measured in headless Chromium (playwright, chromium-1228) and the installed Firefox (WebDriver
BiDi), both without a GPU. Scripts in the session scratchpad (`w12/geo`, `w12/intl`, `w12/cv`).

### T0.1 Colours (dataviz validator, our surfaces)
| Token | Light | Dark |
|---|---|---|
| chart-1…8 | `#257de0 #eb6a26 #00a380 #ca8000 #d96c99 #008a17 #6a4ce2 #ec4647` | `#338ced #e76624 #00a888 #d28e05 #e24d8b #0aac23 #9887ef #eb6263` |
| chart-muted | `#8490a2` (3.23:1 on white) | `#6b7788` (3.22:1 on `#1e293b`) |
| chart-seq-1…7 | `#cce3fd #9dc8f7 #6aabf1 #338ced #2370cd #1757ac #0e3d7e` | the same, reversed (zero recedes into the dark surface) |
| chart-neg-3…1, mid, pos-1…3 | `#a02728 #e25552 #f6afa8`, `#cbd5e1`, `#9dc8f7 #338ced #1757ac` | `#f6afa8 #e25552 #a02728`, `#475569`, `#1757ac #338ced #9dc8f7` |

- **Light categorical:** the reference hues, with orange, aqua, yellow and magenta stepped darker
  (same hue and chroma, lower lightness) until they clear 3:1 on the page ground `#f8fafc`. On
  `#ffffff` and on `#f8fafc`, all five checks PASS: worst adjacent CVD ΔE 10.9 (protan), normal
  vision 17.4, all ≥ 3:1. The four light hues no longer need the relief rule.
- **Dark categorical:** the reference dark steps. On `#1e293b` and on `#0f172a`, all PASS: CVD 10.1,
  normal vision 21.1, all ≥ 3:1.
- **First three all-pairs** (scatter, strip): light PASS (CVD 11.4, normal 20.7); dark PASS
  (CVD 12.8, normal 19.4).
- **Ordered ramp** (funnel, ordinal): seq-3…7, `--ordinal` PASS in both modes (light end 2.41:1
  light, 2.97:1 dark).
- **Diverging:** blue and red arms at matched lightness, grey midpoint; waterfall rises and falls
  use pos-2 and neg-2, ≥ 3:1 in both modes.

### T0.2 Width-free geometry
A hand-built bar + line chart in the ADR-023 structure at 320, 390 and 1440, and with 200% root
text: bars in nested SVGs at a percentage sit exactly on their positions (0 px off) and keep their
pixel width; points at `cx="…%"` sit exactly; the line in the stretched viewBox spans the plot with
a 2px stroke at every width (non-scaling); tick text never scales; a container query (≤ 420px)
drops every other label, with no overlap; no sideways scroll. Same in Firefox.
**Decision:** before the script, bar thickness is chosen for a narrow box (so bars never touch at
320); once measured, it widens to the 24px cap.

### T0.3 Formats and time
Node 22.23 (ICU 78.2) and Chromium agree on all 222 date and number cases (6 locales × 3 zones ×
9 date styles; 7 locales × 8 number styles). Firefox differs in 12: `hour: 'numeric'` in 24-hour
locales ("0:30" against "00:30").
**Decision:** time labels use a 2-digit hour when the locale's hour cycle is h23 or h24 (all three
agree); every text node from `Intl` carries `suppressHydrationWarning`, so another engine's
difference keeps the server HTML instead of re-rendering the chart.

### T0.4 Role and keys
Decided by ADR-023 §7 (a focusable `role="application"` with `aria-roledescription`, a live
region, the table as the equivalent); checked with axe and the accessibility tree in W1.

### T0.5 Canvas against SVG
| 50,000 marks | Chromium | Firefox |
|---|---|---|
| SVG circles | 312 ms | 367 ms |
| Canvas arcs, one path | 321 ms | 271 ms |
| Canvas squares | 62 ms | 58 ms |
| Canvas line, every point | 10,997 ms | 10,983 ms |
| SVG line, every point | 69 ms | 139 ms |
| SVG line reduced per pixel column (first, min, max, last), 200,000 in | 55 ms | 36 ms |

**Decision (a change from the spec, for the owner):** lines and areas stay SVG and are reduced per
pixel column when longer than two points a pixel. That reduction draws the same pixels as every
point, and it is faster than a canvas here. The canvas renderer is for points (scatter, bubble,
strip) past 5,000 marks: squares past 20,000, dots below. The reduction replaces largest-triangle
thinning for lines (it is exact, not an approximation). Before the script, points past 5,000
draw one per occupied cell in SVG.

## W1 Core, BarChart, LineChart, Sparkline (2026-12-24)

**Built** (`src/charts/`, entry `@emilirgi/ui/charts`):
- `core/`: rows to series (wide and long rows, accessors, aggregate, fold to "Other", stable
  colour slots), ticks (nice, log), time ticks in a zone, scales (linear, log, time, band, point),
  Intl words, text widths, paths (linear, monotone smooth, step, areas, arcs), index, stacking
  (stacked, 100%, diverging), CSV with formula guards, the summary, per-column and per-cell thinning.
- `frame/`: layer descriptors read in one pass (lazy Server Component references resolved),
  `buildChart` (gutters, ticks, end labels, narrow flags before measuring), axes, legend, the table
  view (1,000 rows shown, a note past that).
- `Chart` (client): measures its plot, keys (arrows swap for horizontal), pointer and touch readout,
  debounced live text, a dashed reference line at the index base, CSV download after hydration.
- Layers `Bars` (grouped, stacked, percent, diverging; vertical or horizontal; `valueLabels`) and
  `Line` (linear, smooth, step; markers; gaps break or connect; names at the ends).
- Ready-mades `BarChart`, `LineChart` (server-safe compositions) and `Sparkline` (server-safe,
  `role="img"`, named by first, last, lowest and highest).
- Tokens: `--color-chart-1…8`, `-muted`, `-seq-1…7`, `-neg-1…3`, `-mid`, `-pos-1…3` in light, `.dark`
  and `[data-theme='system']`; contrast pairs for the 8 slots, muted, rise and fall at 3:1 on bg and
  surface (optional pairs: a theme file from before charts still passes).
- `package.json` `./charts`; ESLint `charts` folder (foundations only); size lines.

**Deviations from the plan, all small:**
- `BarChart` takes `valueLabels` (boolean), not `labels="end"`: `labels` is the strings object on
  every chart.
- `Series` carries an optional `paint` (diverging tones) and `yFormat` (shares as percent);
  `Prepared` carries `axis` (percent format, sizes without sign) and `room` (space for value
  labels above or to the right). `LayerInput` passes the chart's `format` for label widths.
- Nice domains round in one pass at a finer step than the ticks (two passes turned -42…82 into
  -100…100 on a narrow axis). Months and years count at their average lengths for the time step.
- Every chart keeps a right gutter (12px, more for value labels), so the last tick and the longest
  bar's label stay inside; the last value tick anchors to its end when it would not fit.
- Horizontal height comes from bars per row (a stacked layer is one bar a row): 36px a row for one.

**Checks:** `npm run check` green (890 tests: 36 core, 18 component, 5 server render among them);
axe on the chart clean; story sweep 246 stories × 2 themes, 0 violations; screenshots of every
chart story at 900 and 390, light and dark, looked over (fixed: clipped last tick and labels on
horizontal bars, one date on a short time axis at 390, a doubled diverging range).
**Size:** Sparkline 1.51 kB, BarChart 17.8 kB, LineChart 17.0 kB, everything in `/charts`
19.6 kB brotli (line 60). Most of it is `@internationalized/date` (time axes need it); no
tailwind-merge, no React Aria.

## W2 Bars, lines and areas (2026-12-24)

**Built:** `Area` and AreaChart (see-through washes from zero, stacked, 100%; linear, smooth and
step; names at the ends when unstacked); `Band` (a range around a line from two fields, a target
range from two numbers, a period from `from` to `to`); `ReferenceLine` (`y` or `x`, a label with a
surface halo); LineChart's `band`; SegmentedBar (server-safe: thin 8px with round ends, tall 28px
with shares inside where they fit and the rest in its legend, "Other" past 6, tooltips by SVG
`<title>`, every part in its accessible name); `Bullet` and BulletChart (a thin bar over up to three
grey ranges, a target tick, every part in the readout and table); `Dumbbell` and DumbbellChart
(two steps of the sequential blue, joined by a line). Stacked, 100% and diverging bars and the
combo were built in W1 and got their stories there.

**Frame additions:** `Prepared.table` (columns the table adds: a band's low and high),
`Prepared.notes` (what screen readers hear about marks with no series: "Target: 420."), read
through the plot's `aria-describedby` before the keys; `Prepared.perRow` (a bullet or dumbbell row
is one mark tall); `Series.swatch` (a target is a line in the legend); a series with its own paint
takes no colour slot. Text inside a fill uses new tokens `--color-chart-on-1…8` and `-on-muted`
(near-black or white, whichever reads at 4.5:1; contrast pairs added, all pass in both modes).
The step area's lower edge walks back vertical-then-across (it was mirrored).

**Checks:** `npm run check` green (900 tests; 9 component and 1 server-render added for W2); story
sweep 256 × 2 themes, 0 violations; screenshots at 900 and 390, light and dark (fixed: bullet and
dumbbell rows were sized as one bar a series). **Size:** Sparkline + SegmentedBar 2.71 kB (line 5),
AreaChart 18.1 kB, everything in `/charts` 23.7 kB (line 60).

## W3 Parts and spread (2026-12-24)

**Built:** `Arcs` with PieChart and DonutChart (a fixed square whose radius follows the height;
largest first clockwise from 12 o'clock; six named parts and "Other", folding only when two or more
would go into it; parts of zero or less stay out of the drawing and in the table; 2px surface gaps;
each share on its slice in `chart-on-N` where it fits, beside it on a leader line where the width
allows, else in the legend beside the name; colours follow the part, in data order, not its rank;
the donut's total in the middle; what "Other" holds told to screen readers). `Points` with
ScatterChart (x and y numbers or time; `seriesBy` up to three groups, the rest "Other"; `size`
makes bubbles whose area follows the value, with a size key named for the measure; `trend` a
dashed least-squares line a group, its ends told to screen readers at three significant digits;
`name` heads the readout and the table). `Bins` with Histogram (nice or set bins written "10–20",
counts or `share`, up to three groups overlaid as step outlines over a 12% wash). `Boxes` with
BoxPlot (quartiles, median, whiskers to the last value within 1.5 × IQR, outliers as rings,
every number in the readout and table; `points` draws every value as a dot under an outlined
box). `Strip` with StripPlot (a dot a row in its category's column, spread sideways without
randomness by the nearest free place). Core: `bins.ts` (nice bins, counts closed at the last
edge), `stats.ts` (quantiles, box numbers, least squares, the sideways spread), `nearest.ts` (a
grid index for the pointer).

**Frame additions:** items mode (`Prepared.items`): one mark a row, read in order by place then
value; left and right step through a series, up and down go to the next series' nearest mark;
the table and CSV list every row (name, series, x, value, more). Pie mode (`polar`): no axes or
gutters, every arrow key steps through the slices. `paintAt` (the readout swatch in the slice's
colour), `rowsAt` (a box's quartiles in the readout), `legend` (entries from the layer),
`summary` (a pie names its parts and shares), `xText` (a bin as a range), `xExtent`, `xTitle`
(the x axis named under the plot on scatter and histogram), `sizeKey`. `LayerInput` passes the
app's `colors` and `highlight` for layers that colour parts themselves. Number and date formats
an engine refuses (a unit it lacks) now fall back to plain numbers instead of throwing: one bad
option used to take the whole chart down.

**Deviations:** histogram bars are square, no 4px round end: bins abut on a continuous axis and
are drawn as one path in the width-free viewBox, where corners would stretch. Box and strip
plots are vertical only for now (ready-mades leave out `orientation`). Scatter past 5,000 points
is left to W5 (canvas), as planned.

**Checks:** `npm run check` green (928 tests: 42 core, 21 component and 1 server-render added for
W3); contrast passes in both modes; check-dist 122 client, 170 server-safe modules. Screenshots at
900 and 390, light and dark, and the readout on a hovered slice and a keyed scatter point, looked
over (fixed: size key in the chart's format, dots hiding the box, axes unnamed on scatter and
histogram, trend ends at three decimals). **Size:** PieChart 19.4 kB, ScatterChart 18.9 kB,
BoxPlot 18.6 kB, everything in `/charts` 31.3 kB brotli (line 60).

## W4 Grids, flows and panels (2026-12-24)

**Built:** `Cells` with Heatmap (rows by columns, each cell coloured by value: the sequential ramp in
up to seven nice steps, or with `midpoint` the diverging pair, grey at the midpoint, three steps
each side; the legend is the scale; two rows for one cell add up). `Days` with CalendarHeatmap (a
column a week, a row a weekday in the locale's order, Monday in en-GB and Sunday in en-US; months
named over the week their first day falls in, the year on the first and on January; every day in
the range drawn, days without data as gaps; days counted in the chart's time zone; the readout
heads each cell with its full date). `Steps` with WaterfallChart (each change floats from the
running total, rises `pos-2`, falls `neg-2`, `total` rows and `end` stand on zero in grey, thin
connectors at each running total; the table and readout add the running total; signed value
labels, every one or none). `Stages` with FunnelChart (horizontal bars from the widest, one hue
stepping lighter, each labelled with its count and its share of the stage before; that share is a
table column and a readout line). `SmallMultiples` (server-safe, no hooks): one panel a group in a
grid that wraps with the width, one shared nice y range (or `independent`, `zero`), one legend
above with colours held per series, the render function given `{title, data, yDomain, colors,
legend: false, endLabels: false, height, locale}`. Core: `calendar.ts` (a day's week start,
weekday and date in a zone and locale; up to 1,100 days; short weekday names). `layers/heat.ts`
(the cell scale and shared cell geometry; not `cells.ts`, which clashed with `Cells.tsx` on file
systems that ignore case, as the existing guard test caught).

**Frame additions:** grid mode (`Prepared.rows`): rows named in the left gutter (widest name, up to
40% of the width), the height from the rows (`rowHeight`, 28 for a heatmap, 20 for a calendar),
no value axis or zero line; `bandPadding` (cells touch, a 2px surface ring between them); `colTicks`
(column labels at chosen columns, skipped when they would overlap); `readoutOne` and `readoutLabel`
(the readout shows the one cell); `headingAt` (a layer heads the readout, by x value). `paintAt`
now takes the x value, not the index (an index into a layer's own points would misalign once a
layer drops a point). `endLabels: false` on any chart (panels share one legend). Category axes now
shorten a long name before they skip every other one, while each category has 56px or more ("Wages,
a…" beside every bar, rather than every other bar unnamed). Diverging legends write a range as
"-2 °C to -1 °C" (`between`), not with a dash between two minus signs. New labels: `week`,
`calendar`, `rise`, `fall`, `running`, `ofPrevious`, `between`.

**Deviations:** waterfall totals are muted grey, not categorical slot 1, which sits too close to the
rises' `pos-2` blue. Calendar and heatmap cells may be narrower than 24px on a phone (a year is 53
columns); the pointer picks the nearest column and the keys step a cell at a time, so every cell is
still reachable. Waterfall value labels hide below the width where every one fits its band (the
readout and table still carry them). Heatmap and calendar have no `orientation`.

**Checks:** `npm run check` green (943 tests: 12 component and 1 server-render added for W4, 2 core
calendar); contrast passes in both modes; check-dist 125 client, 177 server-safe modules (`SmallMultiples`
and `heat.ts` server-safe). Screenshots at 900 and 390 light and 900 dark looked over (fixed: waterfall
labels colliding at 390, every other category unnamed, line names repeated in every panel, the
diverging legend's double minus). **Size:** Heatmap 18.7 kB, WaterfallChart 18.7 kB, FunnelChart
18.5 kB, everything in `/charts` 34.9 kB brotli (line 60).

## W5 Live and large (2026-12-24)

**Built:** `useRollingData({ keep, span, x, initial })` → `[rows, push]`: the app pushes rows from
its own source; pushes within one frame land as one update (one render however fast rows come),
the window keeps the last `keep` rows (500 by default) and none older than `span` ms before the
newest; a waiting update is cancelled on unmount. `live` on any chart: a Pause button (after the
script, first in tab order) holds the drawing still while rows go on arriving and Resume shows the
newest; the cursor keeps its x value as the window moves, and sits on the oldest once its own has
left; nothing is announced as values arrive. While it runs the plot's name says what it is and
that Pause holds it still (the full summary, with values, would change every frame); paused, the
full summary returns. `renderer` (`auto`, `svg`, `canvas`) on any chart: scatter and strip marks
draw on a canvas past 5,000 marks once the script runs (or always with `canvas`), one path a
series, 3px squares past 20,000; colours come from hidden SVG probes wearing the series' classes,
so the tokens and the theme decide, and the canvas draws again on a resize or a theme switch
(`.dark` or `data-theme` on any element, or the device's setting), only when a colour or the width
changed. Before the script, and where a canvas is refused, a dense layer sends one dot a 4px cell
in SVG. Axes, the readout and the focus outline stay SVG; the pointer finds points through the
same grid index. Core: `rolling.ts` (the window), `nextFrame.ts`.

**Frame changes, from measuring 50,000 points:** every pointer move used to prepare every layer
from all rows and write the whole table again (66 ms a move on the scatter). Now layers are
prepared once per props (`prepareLayers`), laid out once per width (`buildChart` takes them
prepared), and what depends on the data alone (x values, the item order, each series' lookup,
made on first use) is kept with the prepared layers, so a new width lays out in 8 ms instead of 80.
The table rows are written once per data (`dataKey`). Past 20,000 marks the canvas writes its 3px
squares straight into the pixel buffer (a few ms) instead of tracing them as paths (about 60 ms);
reading the canvas width once per draw, not once a square, was the difference between 327 ms and
under 10 in Chromium.

| 50,000 points, production build | Chromium | Firefox |
|---|---|---|
| Line: a new width (prepared layers kept, laid out and drawn) | 46 ms | 52 ms |
| Line: pointer move (readout) | 17 ms | 16 ms |
| Scatter: a new width (canvas drawn again) | 42 ms | 44 ms |
| Scatter: pointer move | 17 ms | 16 ms |

Each figure is measured from the change to the second frame after it, so it includes up to two
frames' wait (about 33 ms); before these changes the scatter took 227 ms and 252 ms for a new
width and 66 ms and 72 ms a pointer move. New data of that size (a live window would not be) costs
about 30 ms to prepare and 70 ms to lay out in Node, before drawing.

**As W0 decided (a change from the spec):** lines and areas stay SVG at any length, cut per pixel
column (first, lowest, highest, last), which draws the same pixels as every point; `renderer`
applies to point marks only.

**Checks:** `npm run check` green (957 tests: 2 core rolling-window, 11 live and canvas with a
mocked context, 1 server-render added for W5); contrast passes in both modes; check-dist 127
client, 179 server-safe modules. Story sweep 275 × 2 themes, 0 violations. The live story ran 300 s
in Chromium and 60 s in Firefox: the page held 550–560 nodes throughout, Pause held the drawing
while rows arrived and Resume showed the newest. The canvas took the dark colours when `.dark` was
added to the page (blue 37,125,224 to 51,140,237). Screenshots of the live story (900 light, 390
dark) and the 50,000-point line and scatter (900 and 390, light and dark) looked over (fixed: 7px
squares that merged into solid bands, now 3px; the story's sizes rounded to whole metres, which
drew stripes). **Size:** LineChart 20.9 kB, ScatterChart 20.84 kB, everything in `/charts`
36.93 kB brotli (line 60).

## W6 Release prep (2026-12-24)

**T6.1:** README "Charts: `@emilirgi/ui/charts`" before the React Hook Form section: the table of
ready-mades, data, no second axis (`index`), your own mix, reading without the picture, live data
(an `EventSource` example), large data, and when not to draw a chart; a minor changeset; the
ADR-023 built update (the W0 change to point 8, the live name, the two-step frame, the frame modes,
the deviations). Every export the changeset names was checked against `src/charts/index.ts`; the
README's table sentence was corrected (the table shows the first 1,000 rows; the CSV has all).

**T6.2:** `npm run check` green (958 tests, with the slot fix from the security review); story sweep
275 × 2 themes, 0 violations; geometry of the 234 stories `main` has, at 390, 820 and 1440, at
100% and 200% text: 702 views each, identical. A page of ten charts (line, bars, pie, 8,000-point
scatter, heatmap, calendar in Europe/Tallinn, waterfall, small multiples, a live line) server-
rendered under `default-src 'self'; style-src 'self'; script-src 'self'`, with no script and then
hydrated, in Chromium and Firefox: every chart, plot, mark and table there before the script, no
`style` attribute, no CSP violation, no console error or hydration warning; after the script, the
canvas, Pause, ten CSV buttons and the keys' readout. All 41 chart stories at 320 and at 320 with
200% text (Chromium), and at 320, 390 and 1440 (Firefox, 123 views): no sideways scroll, no
console error. Firefox reports an inner `<svg>`'s box as its whole viewport (the pie's centred
`<svg x="50%">` runs past the edge, empty) or unscaled (the `preserveAspectRatio="none"` plot);
screenshots show the marks where Chromium draws them, so these are no overflow.
