# Staff Engineer: wave-12

**Date:** 2026-12-24 · **ADR:** ADR-023

## Patterns
- **Files:** `src/charts/core/*.ts` with a `*.test.ts` each; `frame/`, `layers/` and one file per
  ready-made; tests per batch (`charts-core.test.tsx`, `charts-bars.test.tsx`, …); stories under
  "Charts/…" per group; a "wave 12 batch N" block in `server-render.test.tsx`.
- **Layers:** a component plus a `chartLayer = { kind, prepare }` static; `prepare` is pure (rows
  and frame options in, a `Prepared` object out). The component only draws.
- **Geometry:** x as fractions written as percentages; y in pixels; paths in the stretched nested
  SVG with `vector-effect="non-scaling-stroke"`; pixel-sized marks in a nested SVG at a percentage.
  Numbers rounded to 3 decimals in attributes, so the server and the browser write the same HTML.
- **Classes:** static lists (`FILL[slot]`, `STROKE[slot]`), never built from strings.
- **Strings** in one `labels` object for the frame, merged per chart; `fill` for placeholders;
  numbers and dates only through `format.ts` with the chart's `locale` and `timeZone`.
- **Server-safe first:** pure core; ready-mades without hooks; the frame and layers client.

## Cross-cutting
- **Determinism:** no `Math.random`, no `Date.now()` while drawing, no measuring on the server.
- **Access:** the frame owns the names, keys, live region and table; layers give readout rows.
- **Security:** text from data only as text nodes (never HTML); CSV cells guarded against formulas;
  no `href` from data.
- **CSP:** no style attribute in server HTML; the readout's position via CSSOM in the browser.
- **No new dependencies.**
