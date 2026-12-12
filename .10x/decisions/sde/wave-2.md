# SDE: wave-2

**Date:** 2026-12-12 · **Branch:** `wave-2`

## W0
- **T0.1:** the layer rule is a lint rule (`eslint.config.js`, `no-restricted-imports` per folder,
  ADR-012). Proved on a scratch file: `navigation → data/Badge` and `forms → overlays/Dialog` fail,
  `navigation → overlays/Dialog` passes. The whole repo passes.
- **T0.2 spike** (scratch tests, deleted):
  | Question | Answer |
  |---|---|
  | TableFooter beside detail rows | Works with our `Table` and `Row`: `<tfoot role="rowgroup">`, body keeps its detail row. Footer rows inherit Row's hover and selection classes, so `TableFooter` turns those off |
  | Slider in server HTML | React Aria writes `style` on the track (`position`, `touch-action`), each thumb (`left: N%`, `transform`) and the hidden range input (visually hidden). Goes on the README's CSP list |
  | Meter in server HTML | No `style` from React Aria; our fill sets one, as ProgressBar |
  | SegmentedControl in server HTML | `ToggleButtonGroup` single selection renders `role="radiogroup"` with `role="radio"` buttons; `SelectionIndicator` renders a plain `div` inside the chosen one, no `style` |
  | Palette in our modal | `Autocomplete` + `SearchField` + `Menu` inside `ModalOverlay`/`Modal`/`Dialog`: the input takes focus; `useFilter({ sensitivity: 'base' }).contains` matches "cafe" to "Café menu"; the filter's third argument is the node, so `node.value` gives keywords; the first Escape clears the text, the second closes |
  | ActionBar's observer | Standard `IntersectionObserver`; checked in Chromium with its story (W5) |
- **Found in passing (pre-existing):** React Aria's visually hidden inputs carry inline styles in
  server HTML, so the README's CSP list likely misses v1's Checkbox, Radio and Switch too. To check
  and fix in T7.1.
