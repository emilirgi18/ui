---
'@emilirgi/ui': minor
---

Wave 7: dates and booking. Date and time fields in the main entry, and booking and event parts
for `/site`. Every value is an ISO string; a site that upgrades and changes nothing looks and posts
the same.

- New in the main entry: `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `Calendar` (one
  or several days), `RangeCalendar` and `TimeSlots`. The calendars render a still month on the
  server and the live one after the page runs, so a server in another time zone never disagrees with
  the browser; pass `today` to set the day.
- `pickers` puts month and year menus in a calendar's heading; the year menu lists every year from
  `minValue` to `maxValue`, so a date of birth takes one pick.
- `Booking` (in `/site`): a calendar of your free days, the chosen day's times, name, email, a note and your own
  fields; posts `date`, `time` and `timeZone` and shows your answer like `ContactForm`.
- New in `/site`: `EventCalendar` (a month that marks the days with events and lists the chosen
  day's), `EventHeader` (one event's first screen), `AddToCalendar` (four plain links in a
  `<details>`, no script) with `toIcs` for your own `.ics` route, `Schedule` (a programme by day,
  tracks side by side from 1024px) and `ZoneNote` ("Times are Tallinn time", for visitors on
  another clock).
- `EventList` takes `price` and `when` (your own words for a course's dates).
- `ContactForm` and `SignupForm` take an opt-in `honeypot="website"` field; `Honeypot` is exported
  for your own forms.
- `Checkbox`, `Radio` and `Switch` move off React Aria's deprecated parts inside; their props and
  looks are unchanged.
- Size lines: the app set goes to 236 kB with the date fields, `/site` to 82 kB with Booking and
  EventCalendar; DatePicker alone 75 kB, Booking alone 52.
