# Staff Engineer: wave-2

**Date:** 2026-12-12

## Patterns (as v1 and wave 1)
- One component per file. Tests in a wave 2 file per group: `foundations/tools.test.tsx`,
  `forms/forms-wave2.test.tsx`, `overlays/CommandPalette.test.tsx`, `navigation/bottom-nav.test.tsx`,
  `feedback/meter.test.tsx`, `data/data-wave2.test.tsx`, `site/blocks.test.tsx`,
  `site/hours.test.ts`, `site/action-bar.test.tsx`. Stories in a wave 2 file per group.
- `data-slot` on every root and part. New names: `kbd`, `toggle-button`, `toolbar`,
  `toolbar-group`, `toolbar-separator`, `segmented-control`, `segment`, `segment-indicator`,
  `command-palette`, `command-input`, `command-list`, `command-item`, `command-palette-trigger`,
  `combo-box`, `combo-box-button`, `number-field`, `number-step`, `slider`, `slider-track`,
  `slider-fill`, `slider-thumb`, `stat`, `stat-change`, `meter`, `tag-group`, `tag`,
  `tag-remove`, `table-footer`, `action-bar`, `action-bar-spacer`, `bottom-nav`,
  `bottom-nav-item`, `feature-grid`, `feature`, `logo-row`, `steps`, `step`, `pricing`, `plan`,
  `comparison-table`, `quote`, `people-row`, `person`, `photo-pair`, `photo-band`, `app-frame`,
  `hours`, `hours-status`, `faq`, `faq-item`.
- Variants named for intent: `FeatureGrid layout: grid | bento`, `PhotoPair split: equal |
  wide-left | wide-right`, `Stat tone: good | bad | neutral`.
- Every default string is a prop with an English default; parts with several take a `labels`
  object (BottomNav, CommandPalette, ComparisonTable, Hours, RangeSlider, TagGroup).
- Data props for lists of things (`items`, `plans`, `people`, `logos`, `week`); composition for
  content (`AppFrame` children, `ActionBar` children, `FeatureGrid` `visual`).

## Cross-cutting
- **Import rule as lint (ADR-012):** added first, so every new file is checked from the start.
- **Server-safe:** Kbd, Stat and the 11 blocks other than Hours carry no directive and no hooks;
  `site/hours.ts` too. Everything else is `"use client"`. check-dist enforces both ways.
- **Inline styles:** only what React Aria writes (slider positions, meter fill, maybe the
  indicator); our own code sets CSS variables on `style` only where the README lists it.
- **Focus:** the one `focusRing`. ActionBar is `inert` while hidden.
- **Touch:** 44px targets on coarse pointers: NumberField steps, slider thumbs' touch area,
  BottomNav items, tag remove buttons, ActionBar buttons.
- **Motion:** only in `motion.css`, keyed on `data-slot` and React Aria's data attributes; at
  rest under reduced motion and `data-motion="off"`.
- **Links from data:** `safeHref` on every `href` that React Aria turns into `data-href` (Tag,
  palette items, ComboBox rows), extending the wave 1 test.
- **Numbers:** tabular figures (`tabular-nums`) in Stat, Meter, Slider values, TableFooter,
  Pricing and Hours.

## Tests per part
Keyboard first, then pointer, then `expectNoAxeViolations`, as before. jsdom has no layout or
IntersectionObserver: ActionBar's observer is stubbed; Hours runs on fixed `Date`s through the
pure module and fake timers for the minute tick; SelectionIndicator and slider positions are
checked by attributes, not geometry. Geometry and overflow are checked in Storybook (Chromium) at
390, 820 and 1440.
