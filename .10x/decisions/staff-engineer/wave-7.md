# Staff Engineer: wave-7

**Date:** 2026-12-20

## Patterns
- One component per file. `src/dates/`: `values.ts` (internal), `DateField.tsx`, `TimeField.tsx`,
  `Calendar.tsx` (Calendar and RangeCalendar), `DatePicker.tsx`, `DateRangePicker.tsx`,
  `TimeSlots.tsx`, `Booking.tsx`, `EventCalendar.tsx`, `index.ts`. `src/site/`: `Schedule.tsx`,
  `EventHeader.tsx`, `AddToCalendar.tsx`, `ics.ts`, `ZoneNote.tsx`, `Honeypot.tsx`.
- Tests: `dates-values.test.ts`, `dates-fields.test.tsx`, `dates-calendars.test.tsx`,
  `dates-slots.test.tsx`, `booking.test.tsx`, `event-calendar.test.tsx` in `src/dates`;
  `site-schedule.test.tsx`, `ics.test.ts`, `site-event-header.test.tsx` in `src/site`, plus the
  honeypot cases in the existing form tests.
- Stories: `Dates.stories.tsx` ("Dates/Fields and calendars"), `Booking.stories.tsx` ("Site/Booking
  and events": Booking, EventCalendar, Schedule, EventHeader, a class list from EventList).
- `data-slot` names: `date-field`, `time-field`, `date-picker`, `date-range-picker`, `calendar`,
  `range-calendar`, `calendar-cell`, `time-slots`, `time-slot`, `booking`, `event-calendar`,
  `schedule`, `session`, `event-header` (with `data-hero="event"`), `add-to-calendar`, `zone-note`.
- Every visible string a prop with an English default; dates and times by `locale`.
- Defaults are today's looks: existing stories keep their geometry against `3df9b81`.
- Story data: invented names, towns only, `.example` addresses, no phone numbers; pictures from the
  existing story assets.

## Cross-cutting
- **Contrast:** no new tokens. Selected day and slot: action on action-ink; today: a ring in the
  action colour; unavailable and taken: muted ink with a strike, never colour alone.
- **Focus rings:** `focusRing` on every cell, slot, button and link.
- **Tap size:** day cells, slots, the calendar's buttons and the add-to-calendar links 44px.
- **Server render:** every new part in `server-render.test.tsx`; URL props fed `javascript:`;
  no inline styles (the schedule's rows by classes or grid-line attributes).
- **Development warnings:** `typeof process !== 'undefined' && process.env?.NODE_ENV !==
  'production'`, once per message.
