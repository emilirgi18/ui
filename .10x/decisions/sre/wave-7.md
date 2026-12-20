# SRE: wave-7

**Date:** 2026-12-20

## Targets
Earlier targets hold. New release-blocking budgets, set by the owner: `/dates` 90 kB (84.47),
DatePicker alone 75 (72.91), Booking alone 52 (50.00); `/site` raised from 55 to 58 (56.14). The app
set is 133.42 of 150. **Watch:** DatePicker alone has 2.1 kB left and Booking 2 kB; most of their
weight is React Aria's date code and its strings for every locale, so the README points apps to
React Aria's locale plugin. A further `/site` part needs the owner's call again, or goes in its own
entry (ADR-017).

## Runbook additions
- **"The calendar is a day off" or "today is ringed on the wrong day":** pass `today` (the venue's
  date, from the server) and the venue's `timeZone`; without `today` it is worked out in the
  browser after the page runs. React Aria's "Today" in a cell's name follows the visitor's own zone.
- **"The calendar doesn't respond before the page's script":** by design the server renders a
  still month (no hydration mismatch); the live calendar follows. Booking needs script: the README
  asks for a contact line near it.
- **"A date posts as empty":** values are strict ISO strings (`2027-03-12`, `10:00`,
  `2027-03-12T10:00`); anything else is empty, with one console warning in development.
- **"The year menu is too short for a date of birth":** it spans `minValue` to `maxValue`; with no
  bounds, 100 years either side.
- **"Add to calendar does nothing on an iPhone":** pass `icsUrl` (a route serving `toIcs(event)`)
  instead of the built-in `data:` file.
- **"An event's file shows a stray line or field":** `toIcs` escapes every line break and drops
  other control characters (fixed before release, `6940823`); check the event's text for what the
  calendar app shows, and that `url` is a plain http(s) link or a path.
- **"The schedule shows as a list on a wide screen":** more than 6 tracks or 48 times in a day, an
  unknown track, a missing end or two sessions at once in one track; the development console names
  which.
- **"A booking posts a time that was taken":** the site's server must re-check availability; the
  post carries what the browser sent.
- **"Spam through the forms":** pass `honeypot="website"` and drop posts where it isn't empty.
