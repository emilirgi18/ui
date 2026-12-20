# Product Manager: wave-7

**Date:** 2026-12-20 · **Spec:** `.10x/specs/2026-12-20-wave-7-design.md` (approved 2026-12-20)

## Users
1. **A developer building a client's site or app:** wants date and time fields that look like the
   other fields and post ISO strings; a booking section wired to their own availability and action;
   a schedule, an event page and "add to calendar" without writing date maths; values passable from
   a Server Component.
2. **The visitors:** keyboard, screen-reader, touch and low-vision visitors who need a calendar they
   can drive with arrow keys, slots they can tell apart when taken, times on the venue's clock said
   plainly, and nothing that runs off a 320px screen or breaks at 200% text.

## User stories
- As a developer, I put `DatePicker` in a form with `name="delivery"` and read `'2027-03-12'` from
  the form's data.
- As a developer, I grey out Sundays and days before tomorrow in a picker.
- As a developer, I pass `availability` (days and their slots) and my action to `Booking`, and get
  `date`, `time`, `timeZone`, name, email and my own fields back.
- As a developer, I render a two-track schedule for a two-day event from a list of sessions.
- As a developer, I put an `EventHeader` on each event page and serve `/events/[slug].ics` with
  `toIcs()`.
- As a developer, I turn on a honeypot in ContactForm and drop posts where it is filled in.
- As a visitor, I pick a free day, then a time, and book; if I forget the time I'm told where.
- As a visitor in another country, I see that times are the venue's.
- As a visitor, I add an event to my calendar in one press.

## Scope
In: the 12 parts and additions of the spec's §3, the honeypot, the Checkbox, Radio and Switch move.
Out: the spec's §6 (availability logic, payments, time-zone picker, reminders, RRULE, holds).

## Success criteria
| Criterion | Measure |
|---|---|
| Accessible | 0 axe violations light and dark for every new story; keyboard tests per interactive part; all four browser guards clean |
| Compatible | Every existing test unchanged; every existing story's geometry unchanged against `3df9b81`; forms post the same fields without `honeypot` |
| Server-ready | Server render agrees with the first browser render across far time zones; Schedule, EventHeader and AddToCalendar render on the server |
| Light | `/dates` within 65 kB; `/site` within 55 kB; the app set unchanged |
| Released | 0.5.0, a minor, merged and published only on the owner's word |
