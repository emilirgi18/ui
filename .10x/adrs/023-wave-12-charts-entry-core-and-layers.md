# ADR-023: Wave 12 charts in their own entry: our own SVG on a core frame with layers

**Status:** Accepted
**Date:** 2026-12-24
**Feature:** wave-12
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 12 (spec `2026-12-24-wave-12-design.md`, approved) adds charts: a core frame with layers and
about 25 ready-made charts, live updates and very large sets. The owner chose our own SVG with no
new dependency, a core with layers, and `index` in place of two y-axes.

The package's rules make charts harder than in a client-only library:
- every part renders on the server and works before the script (ADR-002, ADR-011);
- no `style` attribute in server HTML (a strict CSP; Meter's width is the one documented exception);
- a module with a hook or React Aria starts with "use client", and no other module does
  (check-dist);
- colours are tokens an app overrides, classes are static strings Tailwind finds in `dist`;
- an app may compose parts from a React Server Component, where only serialisable props cross into
  client components (no functions).

A chart's frame must know every layer's data before it draws any of them (the y domain covers bars
and line; the legend, readout and table list every series), in one render, on the server.

## Decision
1. **Its own entry, `@emilirgi/ui/charts`, from `src/charts`.** `charts` imports `foundations` and
   `lib` only; nothing imports it. The main entry gains only the chart colour tokens.
2. **Our own maths, no dependency** (owner). Pure modules in `src/charts/core` (scales, nice ticks,
   time ticks, formats, rows to series, indexing, stacking, paths, bins, quartiles, thinning, the
   point index, CSV, text widths, the summary), unit-tested without React. Time axes step in the
   app's zone with `@internationalized/date` (already a dependency); text through `Intl`.
3. **One frame, layers as children, read in one pass.** `Chart` (client) walks its children, and
   for each element whose type carries a `chartLayer` descriptor calls `prepare(props, frame)`: the
   layer's series, its x values and y extent, legend entries, table columns and readout rows. The
   frame works out the scales from every prepared layer, then renders the children inside a frame
   context; each layer component reads its prepared entry (a hook, so every layer module is
   legitimately "use client"). Children that reach the frame from a Server Component are lazy client
   references: the frame resolves them as React would before reading the descriptor. Fragments are
   flattened; anything else is rendered as it is (an app's own SVG inside the plot).
4. **Ready-mades are thin and server-safe.** BarChart, LineChart and the rest are `Chart` with set
   layers and defaults, with no hook of their own, so a Server Component can render them with field
   names and `Intl` options. Functions (`x={(row) => …}`, `format={(n) => …}`) need a client
   component; the README says so.
5. **Width-free geometry.** The x direction is drawn in fractions of the plot's width, as SVG
   percentages (`x="37.5%"`, `cx`, `x1`); paths (lines, areas, bands) are drawn in a nested SVG with
   a fixed viewBox stretched to the plot (`preserveAspectRatio="none"`) with non-scaling strokes;
   marks with a pixel size (a bar's thickness cap, a point) sit in a nested SVG placed at a
   percentage. The y direction is in pixels, since the height is fixed. So the server's SVG fills
   any width before the script, with no layout shift and no scaled text. The width only decides
   which ticks and labels show and how thick bars are: the server decides for `width` (default 640)
   with container-query classes that drop every other tick on narrow boxes; once the script runs,
   the frame measures its box (ResizeObserver) and decides again. Pies and donuts are a fixed square.
   The y-axis gutter is its own SVG beside the plot (an HTML flex row), its width from estimated
   label widths.
6. **Colours are tokens and classes.** `--color-chart-1…8`, `-muted`, `-seq-1…7`, `-neg-1…3`, `-mid`,
   `-pos-1…3`, light and dark, in `tokens.css`; marks take `fill-chart-N` and `stroke-chart-N` from
   static class lists. Slots follow the series key, pinned with `colors`. The canvas reads the same
   tokens from computed style and redraws when the theme changes.
7. **One Tab stop, a live readout.** The plot is a focusable element with `role="application"`,
   `aria-roledescription="chart"`, the summary as its name and the keys as its description; the
   arrow keys move a cursor over the prepared marks; the readout shows beside the mark and its words
   go to a polite live region. The table view (`<details>`, server HTML) is the full equivalent.
8. **Canvas past 5,000 marks, in the browser only.** Lines, areas, points and strips draw on a
   canvas over the plot when `renderer="auto"` sees more than 5,000 marks after the script runs;
   axes, grid, legend, crosshair and focus stay SVG. Before the script those layers draw thinned
   SVG (largest-triangle for lines, one point per pixel cell for scatters). The pointer finds points
   through a grid index in both renderers.
9. **Live is a window, not an animation.** `useRollingData` keeps the last `keep` rows or `span` of
   time; `live` makes the x domain follow the newest row, batches redraws to one a frame, and adds a
   Pause button (WCAG 2.2.2). Nothing animates.
10. **No two y-axes.** Two measures of different scale go in two charts (SmallMultiples), a ratio,
    or `index` (owner).
11. **No inline style in server HTML.** Positions are SVG attributes, colours classes, sizes the
    `width` and `height` attributes. The readout's position is set in the browser through the
    element's style object (CSSOM), which a strict `style-src` allows.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Recharts, visx, Nivo, ECharts | Mature, many types | 100 kB+ or many packages, client-only drawing, inline styles, their own look, no table view | Owner chose our own SVG |
| d3-scale and d3-shape under our drawing | Proven maths | Eight packages; time ticks only in the browser's zone or UTC | Owner chose no new dependency |
| Layers as a `layers` prop of plain objects | Serialisable from a Server Component without reading element types | Not JSX; the approved spec writes `<Chart><Bars /><Line /></Chart>` | Children read in one pass do both |
| Layers register through context and effects | No element reading | Two renders; nothing on the server until the script | Breaks server drawing |
| A fixed-width SVG scaled by its viewBox before the script | Simplest | Text shrinks on phones; the drawing jumps when the script runs | Width-free geometry fills the box with real text sizes |
| Canvas for everything | Fast | Nothing before the script, no CSS classes, hard for access | SVG by default, canvas for big data only |
| One `charts.css` with the tokens | Main entry untouched | Apps import another file; Tailwind needs the theme variables to make the classes | Tokens in `tokens.css`, a few hundred bytes |

## Consequences

### Positive
- A chart draws from server HTML at any width, with its table, before the script.
- Apps mix layers freely; every ready-made is a short composition the README can show.
- No dependency to audit or update; time axes in the app's zone.

### Negative
- Our own scales, ticks and paths to maintain and test.
- The width-free geometry constrains drawing: anything with a pixel size goes in a nested SVG.
- Reading element types depends on React's lazy element shape for Server Component children.

### Risks
- Lazy client references changing shape in a React release: one function resolves them, tested with
  a lazy element; a layer it can't read is skipped with a development warning.
- Percent geometry or non-scaling strokes behaving differently in Firefox: the W0 spike checks both
  browsers at 320, 390 and 1440 and 200% text.
- `/charts` past 60 kB: a size line per group; the owner is asked first.

## Dependencies
- ADR-002 (server and client modules), ADR-009 and ADR-012 (layer rule), ADR-011 (before the
  script), ADR-021 (dark tokens and `data-theme="system"`).
- Constrains later chart work: new layers carry a `chartLayer` descriptor; x positions stay
  fractions.

## Update 2026-12-24: built
Built on branch `wave-12` in six batches (W0 spike, then W1–W5). What the build changed or added:
- **Point 8, changed by the W0 measurements:** lines and areas stay SVG at any length. They are cut
  per pixel column to the first, lowest, highest and last value (M4), which draws the same pixels as
  every point and was faster than a canvas (50,000 points: 55 ms SVG against 11 s for a canvas
  line). This replaces largest-triangle thinning. The canvas is for scatter and strip marks only,
  past 5,000 once the script runs or with `renderer="canvas"`: one path a series, then past 20,000
  3px squares written straight into the pixel buffer (tracing 50,000 squares as paths took 60 ms). Before the script, and where a canvas is refused, those layers send one dot a 4px cell.
  The canvas reads colours from hidden SVG probes wearing the series' classes, so the tokens and the
  theme decide, and draws again on a resize or a theme switch.
- **Point 9, added:** while a live chart runs, the plot's name says what it is and that Pause holds it
  still, since the summary with values would change every frame; paused, the summary returns. The
  cursor keeps its x value as the window moves (the oldest once its own has gone). Pause is first in
  tab order, after the script.
- **The frame is built in two steps**, measured on 50,000 points: layers are prepared once per props
  (`prepareLayers`) and laid out once per width (`buildChart`), and what depends on the data alone
  (x values, the order of items, each series' lookup, the table's rows) is kept for that data, so a
  pointer or key move draws only the readout (one frame) and a new width takes about 45 ms in
  Chromium and Firefox (230 ms before). New data of that size costs about 100 ms more to prepare.
- **Frame modes the plan did not name:** items (scatter and strip: one mark a row, read in order),
  polar (pie and donut: no axes, every arrow steps through the slices) and grid (heatmap and
  calendar: rows named in the gutter, one cell in the readout). Layers supply their own legend,
  summary, readout rows and swatches.
- **Formats an engine refuses** (a unit it lacks) fall back to plain numbers instead of throwing.
- **File names:** a helper first built as `layers/cells.js` beside `layers/Cells.js` was renamed
  `heat.js`; the existing case-clash test caught it.
- **Deviations, for the owner:** `BarChart` labels values with `valueLabels`, not `labels="end"`;
  new `chart-on-*` tokens (text on a filled mark) joined the colour set; histogram bars are square
  (they abut on a continuous axis); box and strip plots are vertical only; waterfall totals are
  muted grey, not slot 1 (too near the rises' blue); heatmap and calendar cells may be under 24px
  wide on a phone, so the pointer picks the nearest column and the keys reach every cell; waterfall
  value labels show only when every one fits (the table and readout give them otherwise).
