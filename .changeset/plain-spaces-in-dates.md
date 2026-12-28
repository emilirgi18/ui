---
'@emilirgi/ui': patch
---

Dates and times hydrate: every date and time the package writes (date and time fields, the
calendars' titles, TimeSlots, the site entry's events, schedule, hours and booking, the charts' date
labels) writes the narrow no-break and thin spaces (U+202F, U+2009) that Node's ICU puts before "PM"
and round a range's dash as plain spaces, as Chromium does. The server's text now matches the
browser's, and React no longer reports a hydration mismatch (#418) on pages with a 12-hour time or a
two-month calendar. Found by the docs site.
