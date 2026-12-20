# Architect: wave-7

**Date:** 2026-12-20 · **ADR:** ADR-017 · **Spec:** `specs/2026-12-20-wave-7-design.md`

## Components and boundaries
- **New entry `dates`** (`@emilirgi/ui/dates`, `src/dates/`): DateField, TimeField, DatePicker,
  DateRangePicker, Calendar, RangeCalendar, TimeSlots, Booking, EventCalendar. All client modules.
- **`site`** gains Schedule, EventHeader, AddToCalendar with `toIcs`, EventList's `price` and `when`,
  the honeypot in ContactForm and SignupForm, and the internal client `ZoneNote` and `Honeypot`.
- **Edges:** `dates` may import `forms`, `overlays`, `lib` and `site` (Booking and EventCalendar are
  site sections and reuse EventList, ActionSettled, ZoneNote, Honeypot). `site` never imports
  `dates`; the main entry imports neither. So a site page without dates never loads calendar code.
- **Values** (ADR-017): ISO strings at every public edge; `src/dates/values.ts` converts to and from
  `@internationalized/date` inside. No type of that package is exported.

## Geometry
- **Field parts** sit in forms like TextField (full width of their column, label above).
- **Calendar:** seven 44px columns (308px) plus the frame's padding: fits 320px. RangeCalendar with
  `visibleMonths={2}` puts the months side by side from 768px, stacked below.
- **Booking:** a block inside a `Section`. From 1024px on the 12-column grid: calendar on 1–5, slots
  on 7–12; the form under both on 1–8. Below 1024px stacked.
- **Schedule:** a block in a `Section` (it can run longer than a screen; a schedule is a long list).
  From 1024px with tracks a CSS grid: a time column, one column per track, rows only at the times
  sessions start or end.
- **EventHeader:** `section.hero` (`data-hero="event"`), one `h1`, the HeroCover pattern; without a
  cover as tall as its words, like ArticleHeader.
- **EventCalendar:** the calendar on 1–5 and the day's events on 7–12 from 1024px; stacked below.

## Data flow
- **Booking:** the app passes `availability`, `timeZone` and `action`; the visitor picks; the form
  posts `date`, `time`, `timeZone` and the fields; the app answers with `message`, `tone`, `errors`,
  `defaultValues`. Nothing stored by the package.
- **AddToCalendar:** the app passes the event and optionally `icsUrl`; without it the `.ics` text is
  built during render (`toIcs`) into a `data:` link.
- **Today:** the app may pass `today`; otherwise each part computes it after mount in its
  `timeZone`. The shown month never comes from the clock during render.

## Failure modes
- An unreadable ISO string: empty value, one development warning; never a throw.
- Sessions overlapping in one track: the day falls back to the list, with a warning.
- No script: the date parts and Booking need it (the README says so); Schedule, EventHeader and
  AddToCalendar work without it.
