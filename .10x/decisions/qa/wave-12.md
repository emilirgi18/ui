# QA: wave-12

**Date:** 2026-12-24 · **Branch:** `wave-12` · **Verdict:** Pass (one fix from the security review;
nothing open in the wave)

## Risk profile
A new entry, `@emilirgi/ui/charts`, that nothing else imports: an app that never draws a chart is
untouched unless the theme's new tokens or the shared build changed it (checked: geometry against
`main` identical). The risk is in the charts themselves: a wrong number, mark or date is worse than
no chart; a plot that only a mouse can read fails people; a chart that breaks hydration or a strict
CSP breaks the page around it; 50,000 rows or a fast socket can freeze a tab.

## Strategy (risk first)
- **Core maths, unit tests:** scales, nice domains, ticks (time zones, DST, months), formats,
  series from wide and long rows, gaps, "Other", stacks, bins, quartiles, trend, M4 cutting, the
  calendar, the rolling window, CSV. Fast and exact, so they carry most of the weight.
- **Component tests (jsdom):** every ready-made's marks, summary, legend, table, readout by keys and
  pointer, `live` Pause and cursor, canvas with a mocked context, the slot fix.
- **Server render:** every ready-made renders whole with no `style` attribute, dense layers thinned.
- **Real browsers:** the story sweep (axe, light and dark, sideways and spill guards), a hydration
  page under a strict CSP in Chromium and Firefox, Firefox story sweep, 320px and 200% text, touch
  targets, focus rings, the live story over five minutes, timing on 50,000 points, geometry against
  `main`. Screenshots of every chart story looked over at each batch.

## Quality gates (all passed)
| Gate | Result |
|---|---|
| `npm run check` | 958 tests (831 on `main`; 127 added, none outside `src/charts` changed); contrast passes in light and dark; check-dist 127 client and 179 server-safe modules, exports complete; publint and attw as before |
| Size (brotli) | everything in `/charts` 36.95 kB (line 60, the owner's ask-first mark); every ready-made under its 40 kB line (largest LineChart 20.9 kB) |
| Story sweep | 275 stories × light and dark: 0 violations |
| Geometry against `main` | the 234 stories `main` has, at 390, 820 and 1440: 702 views identical at 100% and at 200% text |
| No script and hydration | 10 charts under `default-src 'self'; style-src 'self'; script-src 'self'`, Chromium and Firefox: whole before the script, no `style` attribute, no CSP violation, no hydration warning or console error; canvas, Pause, CSV and the keys' readout after |
| Narrow and large text | 41 chart stories at 320 and at 320 with 200% text (Chromium); 320, 390 and 1440 in Firefox (123 views): no sideways scroll, no console error |
| Touch (coarse pointer, 390) | Every control in the chart stories 44px or more (table summary, CSV, Pause) |
| Keyboard | A ring on every Tab stop in the 41 stories (plot, table summary, Pause); Sparkline and SegmentedBar are static figures with no stop |
| Live | 300 s in Chromium, 60 s in Firefox: nodes held at 550–560; Pause holds while rows arrive, Resume shows the newest |
| Large data (production build) | 50,000-point line and scatter: a new width 42–52 ms, a pointer move one frame (16–17 ms), in Chromium and Firefox |

## Bugs found and fixed in the wave
Each batch's screenshots and checks found and fixed (details in `decisions/sde/wave-12.md`):
clipped last tick and labels on horizontal bars; one date on a short time axis at 390; a doubled
diverging range; bullet and dumbbell rows sized as one bar a series; the size key's format, dots
hiding the box, unnamed axes, trend ends at three decimals; waterfall labels colliding at 390 and
every other category unnamed at 900; line names repeated in every panel; a double minus in the
diverging legend; dense squares merging into bands. Measuring 50,000 points found the pointer
rebuilding every layer and the whole table on each move (66 ms), a resize at 230 ms, and a DOM
read per square (327 ms in Chromium); all fixed. The security review found series keyed like
object methods ignoring their colour; fixed with a test that failed before.

## Notes
- Firefox reports an inner `<svg>`'s box as its whole viewport (the pie's centred `<svg x="50%">`)
  or unscaled (the stretched plot), so a box-based overflow probe flags them; screenshots show the
  marks where Chromium draws them and nothing scrolls. A probe should measure marks, not inner
  `<svg>` boxes.
- A 50,000-row chart server-renders in 0.5–1.3 s; the README's large-data paragraph covers the
  browser side, and the security note says to page or aggregate on the server.

## Not covered
Safari and iOS, real touch devices, screen readers (the readout's live region is tested in jsdom
and axe only), forced colours and print, right-to-left, a real socket.
