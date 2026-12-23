# SDE: wave-11

**Branch:** `wave-11` (from `main` at `fa73f06`) · **Spec:** approved 2026-12-23 · **ADR:** ADR-022

## W0 Spike (2026-12-23)
A scratch page (`w11/spike/`) driven in Chromium 149 (Playwright) and Firefox (BiDi), at 320px, with
text at 100% and 200%.
- **T0.1 OneTimeCode's boxes:** one input over six drawn boxes (spans behind it, `aria-hidden`).
  Every length is in the field's own `ch`: box 2ch, gap 0.75ch, `letter-spacing` = step − 1ch,
  `padding-left` = (box − 1ch) / 2. Each character's centre sits within 0.1px of its box's centre in
  both browsers at both text sizes; the input never scrolls.
  - **Found:** at 200% text the six boxes were 454px wide, past a 320px phone. Fixed in the spike:
    the field's font size is `min(1.5rem, 100cqi / (n × 2.75 − 0.75) / 0.62)` inside an
    `inline-size` container (a monospace `ch` is at most 0.62em in the font stack). At 320px with
    200% text the field is 279px wide and still aligned.
  - **For W1:** a browser's autofill paints the input's background over the boxes; keep it
    transparent (a long `background-color` transition, the usual way).
- **T0.2 `pattern`:** `escapePattern` escapes `\ ^ $ . * + ? ( ) [ ] { } |` and `/`. Thirteen words
  (`a.b`, `(x)`, `[y]`, `a|b`, `a-b`, `a/b`, `Õunapuu`, `a\b`, `{1}`, `$^*+?`, `Mari & Jaan`,
  `ü-ß ÿ`, `Savi Studio`) each match only themselves (not with a character more, not with the first
  changed), with no pattern error in either browser.
- **T0.3 The interval switch:** `:has(input[name=interval][value=yearly]:checked)` swaps the shown
  price with no script in both browsers.
- **T0.4 Size:** every React Aria part the wave uses (TextField, Button, Checkbox, Meter) is already
  in the app set, so it grows by the wave's own code only. Measured after each batch.
