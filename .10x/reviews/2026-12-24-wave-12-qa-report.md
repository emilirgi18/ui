# QA report: @emilirgi/ui wave 12

**Date:** 2026-12-24 · **Branch:** wave-12 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint, format | Pass |
| Tests | 958 passed (831 on `main`; 127 added; none outside `src/charts` changed) |
| check-dist | 127 client modules, 179 server-safe, exports complete |
| Size (brotli) | Everything in `/charts` 36.95 kB (line 60); LineChart 20.9, ScatterChart 20.84, every ready-made under 40 |
| Contrast | Every pair, the new `chart-*` and `chart-on-*` tokens included, passes in light and dark |
| Storybook build and sweep | 275 stories × light and dark: 0 violations |
| Geometry against `main` | 702 views (234 stories × 390, 820, 1440) identical at 100% and at 200% text |
| No script, then hydration, strict CSP (Chromium, Firefox) | 10 charts whole before the script; no `style` attribute, CSP violation, hydration warning or console error |
| Chromium, 41 chart stories | 320, and 320 with 200% text: no sideways scroll, no errors |
| Firefox (headless), 41 chart stories | 320, 390, 1440 (123 views): no sideways scroll, no console errors |
| Touch (coarse pointer, 390) | Every chart control 44px or more |
| Keyboard | A ring on every Tab stop; arrows, Home, End and Escape tested per chart type |
| Live story | 300 s Chromium, 60 s Firefox: node count flat (550–560); Pause and Resume as specified |
| 50,000 points | A new width 42–52 ms, a pointer move one frame, Chromium and Firefox |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| Frame (50,000 points) | Every pointer move prepared every layer and wrote the whole table again (66 ms) | Layers prepared once per props, laid out once per width; table rows kept per data |
| Frame (50,000 points) | A resize took 230 ms | Data-only work (x values, item order, lookups) kept per data: 45 ms |
| Canvas | A DOM read per square: 327 ms a draw in Chromium | Width read once a draw; squares written into the pixel buffer |
| Canvas | 7px squares merged into solid bands | 3px squares |
| Colour slots | A series keyed `constructor` or `toString` ignored its colour | Own keys only; a test that failed before |

The batches' own fixes (axes, labels, legends, rows, panels) are in `decisions/qa/wave-12.md` and
`decisions/sde/wave-12.md`.

## Open
None in the wave. Carried from earlier waves: SearchField's Clear is 36px on a touch screen; before
the script, Tab enters a RadioGroup on the server's choice.

## Not covered
Safari and iOS, real touch devices, screen readers, forced colours and print, right-to-left, a
real socket.
