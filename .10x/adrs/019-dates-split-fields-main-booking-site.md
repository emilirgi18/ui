# ADR-019: The date fields join the main entry, Booking and EventCalendar join `/site`, no `/dates` entry

**Status:** Accepted
**Date:** 2026-12-21
**Feature:** dates-split
**Author:** 10x-Team (Architect + Staff Engineer)
**Supersedes:** ADR-017 Decision 1 (a separate `@emilirgi/ui/dates` entry)

## Context
ADR-017 put React Aria's date parts and Booking in their own entry, `@emilirgi/ui/dates`, so pages
without them would not pay for the calendar code. ADR-018 then put every wave 8 app part in the main
entry, on the grounds that apps tree-shake what they don't import and one import path is easier to
learn, and kept separate entries only for "site-only or rarely used parts". `/dates` mixes the two:
DateField, TimeField, DatePicker, DateRangePicker, Calendar, RangeCalendar and TimeSlots are form
fields an app uses like TextField, while Booking and EventCalendar are site blocks built on `/site`'s
EventList, ActionSettled, Honeypot and ZoneNote. `/dates` has never been published: 0.5.0, which
would first ship it, is still an open Version PR. The owner asked to merge the dates into the main
package and chose the split (2026-12-21).

## Decision
1. **The date fields go in the main entry** (`@emilirgi/ui`): DateField, TimeField, DatePicker,
   DateRangePicker, Calendar, RangeCalendar and TimeSlots, with their types. Their source stays in
   `src/dates/`, which becomes an app layer under the layer rule (it imports foundations and lib,
   plus `forms/Field` and `overlays/Popover`; nothing imports it but `site`).
2. **Booking and EventCalendar go in `/site`**, beside ContactForm and EventList, and their source
   moves to `src/site/`.
3. **No `@emilirgi/ui/dates` entry.** It is removed before it is ever published, so nothing breaks.
4. Values, today and the still months (ADR-017 Decisions 2 and 3) are unchanged. The size lines
   follow the parts: DatePicker alone and Booking alone stay; the `/dates` line goes; the app set
   and `/site` lines rise to the measured sizes with the owner's word.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Keep `/dates` (ADR-017) | No size lines move; dev servers pre-bundle less | Two import paths for form fields; the adapter can't wire date fields without a third entry | Owner chose to merge |
| Everything from `/dates` into the main entry | One move | The main entry would import `/site` code (Booking and EventCalendar are built on it) | Site parts belong in `/site` |
| Move the date files into `src/forms/` | One folder for every field | A large move for no change to what ships; the calendars aren't fields | A `dates` layer keeps the history and the boundary |
| Keep `/dates` as an alias of the new homes | Old imports keep working | Nobody has the old imports: it was never published | Nothing to keep working |

## Consequences

### Positive
- One import path for every form field; `/site` holds every site block, Booking included.
- The React Hook Form adapter can wire date fields from the main entry later.
- The README loses a section of entry rules.

### Negative
- The "everything (app set)" line grows by the date code (React Aria's date parts and
  `@internationalized/date`), past the owner's earlier 210 kB ceiling; `/site` grows by the calendar
  under Booking. An app pays only for the parts it imports, but a bundler or dev server that does
  not tree-shake pays for all of it.

### Risks
- A name clash between the date exports and the main entry: checked, none.
- Version PR #9 must not be merged before this change, or `/dates` ships once.

## Dependencies
- Builds on ADR-017 (the date parts and their values) and ADR-018 (app parts in the main entry).
- Constrains later waves: date fields are app parts like any other.
