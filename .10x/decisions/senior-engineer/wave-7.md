# Senior Engineer: wave-7

**Date:** 2026-12-20

## Approach per task
- **values.ts:** `readDate` (`/^\d{4}-\d{2}-\d{2}$/` then `parseDate`), `readTime` (`parseTime`),
  `readDateTime` (wall: `parseDateTime`; with `Z` or an offset: `parseAbsolute(iso, timeZone)` then
  the wall time in `timeZone`). Each returns `null` and warns once for anything else. Writers:
  `CalendarDate#toString()`; times trimmed to `HH:mm` unless the granularity is seconds;
  date-times `YYYY-MM-DDTHH:mm`. A `toDateValueProp` helper maps `value`, `defaultValue`,
  `minValue`, `maxValue` and wraps `onChange`.
- **unavailable:** a `string[]` becomes a `Set` of ISO dates; React Aria's `isDateUnavailable`
  gets `(d) => set.has(d.toString())` or the app's function called with `d.toString()`.
- **Today:** never pass React Aria a clock-derived default during render. Set the focused month
  from value, `today` or the first available date; mark today with our own `data-today` from a
  state set in an effect (or from `today`). T0.1 decides whether React Aria's own today attribute
  needs neutralising (`isToday` in render props).
- **Field parts:** wrap React Aria's DateField and TimeField with forms' `FieldLabel`,
  `FieldDescription`, `FieldError` and the input frame styles from `Field.tsx`; segments as
  `DateSegment` with a placeholder colour and a focus fill.
- **Calendar:** `CalendarHeading` plus back and next `Button`s (our IconButton look), React Aria's
  month and year pickers in the heading; cells 44px squares; `data-[selected]`,
  `data-[unavailable]`, `data-[outside-month]`, our `data-today`. Multiple selection passes
  `selectionMode`.
- **DatePicker:** React Aria DatePicker with our field frame, a calendar `IconButton`, and the
  calendar in our `Popover` (`placement="bottom start"`, `offset`); T0.3 decides the phone fallback.
- **TimeSlots:** React Aria `RadioGroup` with `Radio`s rendered as buttons (the radio input stays
  hidden but focusable, React Aria's pattern); groups by `toMinutes` (from `hours.ts`) at 720 and
  1020; a taken slot is `isDisabled` with a visually hidden "taken".
- **toIcs:** CRLF, `BEGIN:VCALENDAR`, `VERSION:2.0`, `PRODID:-//emilirgi//ui//EN`, one VEVENT;
  `DTSTART`/`DTEND` in UTC (`YYYYMMDDTHHMMSSZ`) via `readMoment`-style conversion from the venue's
  wall time and `timeZone`; all-day `VALUE=DATE` with the end exclusive; escape `\\ ; , \n`; fold at
  75 octets counted in UTF-8. Google: `calendar.google.com/calendar/render?action=TEMPLATE&text&dates&details&location&ctz`;
  Outlook.com: `outlook.live.com/calendar/0/action/compose?subject&startdt&enddt&location&body`
  (ISO with Z). All built with `URLSearchParams`.
- **Honeypot:** a `div` with the visually-hidden classes and `aria-hidden="true"` holding a plain
  `<input name tabIndex={-1} autoComplete="off">` with a label (for bots that look for one).
- **ZoneNote:** client; after mount compares `Intl.DateTimeFormat().resolvedOptions().timeZone`
  with `timeZone`; renders nothing on the server and when they match.
- **Schedule:** group sessions by date; a day's row lines are the sorted unique starts and ends.
  Rows can't be set with inline styles (CSP), so a session carries `data-row-start` and
  `data-row-end` (line numbers) and `data-track` (column), and site.css holds attribute rules up to
  48 lines and 6 tracks (`[data-row-start='3'] { grid-row-start: 3 }` and so on). A day past those
  caps, or with sessions overlapping in one track, falls back to the list with a warning.
- **Booking:** controlled day and slot state; `ActionSettled` and the edited-field rule from
  ContactForm; hidden inputs `date`, `time`, `timeZone`; "Choose a time" sets an error and focuses
  the slot group.
- **Chore:** if CheckboxField + CheckboxButton accept the same props, swap inside and keep
  `CheckboxProps` as our own alias of the old shape.
