# Security: wave-7

**Date:** 2026-12-20 · **Branch:** `wave-7` · **Verdict:** Pass, one finding fixed

## Threat model
Wave 7 adds the `/dates` entry (date and time fields, calendars, pickers, TimeSlots, EventCalendar,
Booking) and event parts in `/site` (EventHeader, AddToCalendar with `toIcs`, Schedule, ZoneNote,
an opt-in Honeypot). Two input kinds are new: **values a visitor posts** (Booking's date, time and
zone, read by the site's server) and **a file the package writes** (`toIcs`), which other software
(Apple Calendar, Outlook, Google) parses. Event titles, places, descriptions and links can come
from people other than the site's owner (a community listing, a ticketing feed).

## Review
- **The calendar file (finding, fixed in `6940823`):** `toIcs` escaped LF and CRLF only. A lone CR
  in a title, place or description, or a line break inside the event's `url`, could start a line
  of its own in a calendar app that splits lines on CR (an `ATTACH`, a `VALARM`, a second event).
  Now every line break in text is escaped, other control characters are dropped, and a URL with
  whitespace or a control character is left out. The test tries a lone CR, NUL, ESC, NEL and a
  CRLF in the URL; it fails on the old code.
- **URLs:** the event `url` in the file and the links keeps only `http(s)` or a path; React blocks
  `javascript:` in every new `<a href>` (EventHeader's action, Schedule's titles, EventCalendar's
  list). Google Calendar and Outlook.com links are built with `URLSearchParams` on fixed hosts.
  The server-render test feeds `javascript:alert(1)` to `icsUrl`, the event url, a session's href,
  the header's action and an event's href; nothing runnable is written.
- **The `data:` file link:** written with `encodeURIComponent` and `download`, type
  `text/calendar`; browsers don't open it as a page. `icsUrl` (the site's own route) is the
  recommended way (README).
- **Booking's post:** `date`, `time` and `timeZone` are hidden inputs, so a visitor can post any
  values. The README now tells the site to check on its server that the date and time are still
  one of its free times (also the guard against two people booking one slot). Validation and
  cross-site request protection stay the site's, as with ContactForm (ADR-015).
- **Honeypot:** opt-in, so existing forms post exactly what they did. The field is `aria-hidden`,
  out of the tab order, `autocomplete="off"`, and visually hidden; the README gives the server's
  two-line check (answer as sent, send nothing). Not a security control on its own; no captcha or
  third-party script (ADR-017).
- **Dates:** values are read with anchored regular expressions and `@internationalized/date`;
  anything else is empty with a development warning. No `Date` parsing of free text.
- **Injection:** no `innerHTML`, `eval` or `Function` in the new parts. No inline style in the site
  parts or the still months; the date fields' React Aria styles are listed in the README's CSP
  section.
- **Requests and storage:** the package stores nothing and loads nothing; ZoneNote reads `Intl`
  only.
- **Dependencies:** one added to production, `@internationalized/date` `^3.12.4` (Adobe, already in
  every app through React Aria; one copy, check-dist fails on two). `npm audit --omit=dev`: 0.
- **Privacy:** no telemetry. Story data uses invented names, towns only, `.example` addresses and
  no phone numbers.

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
