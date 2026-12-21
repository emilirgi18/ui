# Architect: dates-split

**Date:** 2026-12-21 · **ADR:** ADR-019 (supersedes ADR-017 Decision 1) · **Owner:** asked to merge
the dates into the main package and chose the split

## Boundaries
- **Main entry (`@emilirgi/ui`):** DateField, TimeField, DatePicker, DateRangePicker, Calendar,
  RangeCalendar, TimeSlots and their types, through `src/dates/index.ts`.
- **`/site`:** Booking and EventCalendar (source in `src/site/`), beside EventList, ActionSettled,
  Honeypot and ZoneNote, which they are built on.
- **No `/dates` entry.** It never shipped (0.5.0 is an open Version PR), so it is removed, not kept
  as an alias.

## Layers
`src/dates` is an app layer: foundations and lib, plus `forms/Field` (label, help, error) and
`overlays/Popover` (the pickers). Nothing imports it but `site` and the tests and stories.
`zoneCity` moved to `lib/zone.ts`, the one thing the date values took from `site`.

## Failure modes
- Merging Version PR #9 before this branch ships `/dates` once, and taking it away later would be a
  breaking change: merge `dates-split` first.
- A bundler that doesn't tree-shake pays for the date code in the main entry (ADR-019, negative).
