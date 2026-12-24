---
'@emilirgi/ui': minor
---

Wave 12: charts, in a new entry, `@emilirgi/ui/charts`. Our own SVG, with no chart library and no
new dependency; nothing else in the package imports it, so an app that upgrades and draws no chart
loads nothing new and looks the same, apart from the new `chart-*` colour tokens in the theme.

- Ready-made charts: `BarChart` (grouped, stacked, 100%, diverging; vertical or horizontal),
  `LineChart` (straight, smooth or step, with a low–high `band`), `AreaChart`, `PieChart` and
  `DonutChart` (up to 6 parts plus "Other"), `ScatterChart` (bubbles with `size`, a trend line a
  group), `Histogram`, `BoxPlot`, `StripPlot`, `Heatmap`, `CalendarHeatmap`, `WaterfallChart`,
  `FunnelChart`, `BulletChart`, `DumbbellChart`, and three that render in a Server Component:
  `SmallMultiples`, `SegmentedBar` and `Sparkline`.
- A `Chart` frame and its layers (`Bars`, `Line`, `Area`, `Band`, `ReferenceLine`, `Points`,
  `Bins`, `Boxes`, `Strip`, `Arcs`, `Cells`, `Days`, `Steps`, `Stages`, `Bullet`, `Dumbbell`) for
  your own mix on one set of axes.
- Your rows as they are: fields or functions for `x` and `y`, dates, numbers or categories found
  from the values, wide or long rows (`seriesBy`), gaps for missing values, "Other" past 8 series,
  colours held by series key, `highlight`, formats for any locale, times in a set time zone, and
  `index` to compare series of different sizes on one axis (there are no second axes).
- Every chart has a plain summary as its name, a table of its values (the first 1,000 rows; the
  CSV download has them all), a legend or names at the line ends, arrow-key reading with a readout that is read out, the same
  readout on hover and tap, and every word in `labels`.
- Live and large: `useRollingData` and `live` (a Pause button; keys stay on their value as the
  window moves); lines of any length drawn per pixel column; scatter and strip marks on a canvas
  past 5,000 (`renderer`).
- Charts render whole on the server with no inline styles, so a strict content security policy
  needs nothing new.
