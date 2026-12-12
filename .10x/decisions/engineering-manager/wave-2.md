# Engineering Manager: wave-2

**Date:** 2026-12-12 · **Branch:** `wave-2` · **Release:** 0.2.0

Tasks are half a day or less. Each batch ends with `npm run check` green and its own commit(s);
the last runs `check:full`. Stories are written with each part, not at the end.

| Batch | Task | Depends on |
|---|---|---|
| W0 | T0.1 Import rule as a lint rule (ADR-012); passes on today's code | — |
| W0 | T0.2 Spike: TableFooter beside detail rows; server HTML of Slider, Meter, SelectionIndicator (inline styles); Autocomplete + Menu inside our modal (filter signature, Escape); ActionBar's observer in Chromium | — |
| W1 | T1.1 Kbd, ToggleButton (+ `PlusIcon`, arrow icons, `lib/platform.ts`) | T0.1 |
| W1 | T1.2 Toolbar, ToolbarGroup, ToolbarSeparator | T1.1 |
| W2 | T2.1 ComboBox (+ section, empty state, async story) | T0.1 |
| W2 | T2.2 NumberField | T1.1 (PlusIcon) |
| W2 | T2.3 Slider, RangeSlider | T0.2 |
| W2 | T2.4 SegmentedControl | T0.2, T1.1 |
| W3 | T3.1 Stat, Meter | T1.1 (icons) |
| W3 | T3.2 TagGroup, Tag (safeHref) | T0.1 |
| W3 | T3.3 TableFooter | T0.2 |
| W4 | T4.1 CommandPalette (dialog, input, list, filter, empty, items with href or action) | T0.2, T1.1 |
| W4 | T4.2 Shortcut, CommandPaletteTrigger, platform key | T4.1 |
| W5 | T5.1 BottomNav and AppShell's `bottomNav` slot | T0.1 |
| W5 | T5.2 ActionBar | T0.2 |
| W6 | T6.1 FeatureGrid, LogoRow | — |
| W6 | T6.2 Steps, Quote, PeopleRow | — |
| W6 | T6.3 Pricing, ComparisonTable | — |
| W6 | T6.4 PhotoPair, PhotoBand, AppFrame | — |
| W6 | T6.5 `hours.ts` and Hours (clock tests) | — |
| W6 | T6.6 FAQ | — |
| W7 | T7.1 Server-render test, CSP list, safeHref test, check-dist counts | W1–W6 |
| W7 | T7.2 README (parts, blocks, bars, CSP), size-limit lines, changeset (minor) | W1–W6 |
| W7 | T7.3 `check:full`: 390/820/1440 geometry of Site Page and AppShell, phone stories, a11y sweep | T7.1, T7.2 |

**Estimate:** 24 tasks, about eight to ten days of focused work.

## Risks and order
- The spike goes first: three of its four answers change how W2, W3 and W4 are built.
- W6 is independent of W1–W5 and could run alongside; done in order here, one change at a time.
- If the size of the wave starts to slip, W6 can be released as its own minor after the rest
  (owner's call; not planned).
