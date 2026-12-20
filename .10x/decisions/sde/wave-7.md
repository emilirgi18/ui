# SDE: wave-7

**Date:** 2026-12-20 · **Branch:** `wave-7` · **Spec:** `specs/2026-12-20-wave-7-design.md` · **ADR:** ADR-017

## W0: spikes (T0.1–T0.4)

Read in React Aria 1.23.0's built code (react-aria-components, react-stately 3.52.0) and measured on
Storybook builds of `main` at `3df9b81` and of this branch.

- **T0.1 Today and hydration: React Aria's calendar reads the clock while it renders, in three
  places.** (1) The shown month: with no value and no `defaultFocusedValue`, `useCalendarState`
  starts at `today(timeZone)`. (2) Each cell's `data-today` and `isToday`. (3) The cell's name
  ("Today, Friday 12 March 2027"), from `useCalendarCell`. (2) and (3) compare with the zone of a
  zoned value, else the zone the code runs in, so a server in UTC and a visitor in Auckland mark
  different days for half of every day, not only around midnight. None of them can be overridden
  from props.
  **Decision:** the calendar grid (Calendar, RangeCalendar, Booking's and EventCalendar's) renders
  React Aria only after hydration (`useHydrated`, a `useSyncExternalStore` with a `false` server
  snapshot). The server and the hydration pass render a still preview of the same month at the
  same size (heading, weekday row, day numbers; `aria-hidden` and `inert`), so there is nothing to
  mismatch and nothing shifts. The shown month is always passed as `defaultFocusedValue` (the
  value, `defaultMonth`, `today`, the first available date, `minValue`); with none of them the
  preview is an empty frame of the same size. The today ring is styled from our own
  `data-current`, set from `today` or worked out after mount in the part's zone; React Aria's
  `data-today` is not styled. Known: React Aria's "Today" in a cell's name follows the visitor's own
  zone, which can be a day off the venue's ring when zones differ by many hours (README note).
  DatePicker's calendar opens in a popover, rendered only after a press: no change needed. The
  fields (DateField, TimeField) are tested in the server-and-browser check like the rest.
- **T0.2 Checkbox, Radio, Switch: moved.** The deprecated parts are React Aria's own
  `CheckboxButton` (and `RadioButton`, `SwitchButton`) given every prop; the new pair adds a
  `<div>` field that holds the state and reads the group's and GridList's contexts (both are still
  provided). Our parts now render `CheckboxField` (`data-slot="checkbox-field"`, `display:
  contents`) around `CheckboxButton` (`data-slot="checkbox"`, our classes) and the same for radio
  and switch. `src/forms/choice-props.ts` routes props as the single part used them: classes,
  `render`, data attributes, mouse, touch, pointer and hover handlers, `dir`, `lang`, `hidden`,
  `inert`, `translate` and `ref` to the label; value, state, ids, aria, focus and key handlers and
  `slot` to the field. The props types stay React Aria's `CheckboxProps`, `RadioProps`,
  `SwitchProps`. Every existing test passes unchanged; new tests (`choice-props.test.tsx`) pin the
  routing. Geometry: 141 stories at 390, 820 and 1440 (423 views), 0 differ from `main` (the
  script skips `display: contents` boxes, which have no box).
- **T0.3 The calendar popover at 320px: fits without the Drawer.** The house tap rule is 44px tall
  on touch (`pointer-coarse:min-h-11`), so day cells are 40px tall (44 on touch) and share the
  width: seven `minmax(0, 1fr)` columns, at most 44px each. At 320 React Aria keeps the popover
  12px from each edge (296px); with the dialog's 16px padding each cell is 37.7px wide and 44px
  tall. Checked in the sweep at 320 when the stories exist (T1.7).
- **T0.4 The `/dates` entry: wired.** `exports["./dates"]` → `dist/dates/index.js`; tsc builds
  `src/dates` with the rest; publint and attw pass for it. `@internationalized/date` `^3.12.4` is a
  direct dependency (lockfile updated offline; one copy, deduped under React Aria). check-dist now
  fails when our range differs from react-aria-components' range. First size reading, DateField and
  TimeField only: **50.63 of 65 kB**. React Aria's date code and its strings for every locale come
  with the first field; the calendar parts share most of it. Measured after each part; if `/dates`
  passes 65 kB, the owner decides. The README will point apps to React Aria's locale-trimming build
  plugin. The chore costs the app set 0.46 kB (133.42 of 150); `/site` unchanged (53.13).

## W1: date parts

- **T1.1 `values.ts`:** readers (`readDate`, `readTime`, `readDateTime`, `readValue`) and writers
  (`writeDate`, `writeTime`, `writeDateTime`, `writeMoment`, `writeValue`), `todayIn`, `zoneCity`.
  Strict: a string that isn't exactly the form (`2027-3-12`, `2027-02-30`, `25:00`) is empty, with
  one `console.warn` per string. Dates are written in the Gregorian calendar whatever calendar the
  locale shows (Thai locales show Buddhist years). A moment is read as the wall time in the part's
  zone and given back with that day's offset (`2027-03-12T10:00+02:00`). Deviation from the staff
  notes: the warning is skipped only when `NODE_ENV` is known to be `production` (read through
  `globalThis`, since a browser has no `process`), so a Vite app's console shows it in development.
  14 tests: far zones, a summer-time change, the Buddhist calendar, round trips.
- **T1.2 DateField, TimeField:** React Aria's fields with forms' label, help and error and the
  TextField frame (`min-h-11`, wrapping at 200% text; the ring while a segment has focus);
  `I18nProvider` with `locale` (default `en-GB`) round each, so the server and the browser format
  the same way. Our own hidden input carries the ISO string the part gives `onChange` (React Aria's
  sends seconds: `10:00:00`); React Aria keeps its own unnamed input for validation and reset.
  DateField: `granularity` adds a time, `timeZone` shows moments on the venue's clock; a bound may
  be a date on a date-time field. 10 tests (`dates-fields.test.tsx`).
- **T1.3 Calendar, RangeCalendar:** `calendar-parts.tsx` holds the header (back, the month, next;
  or the month and year menus as native `<select>`s, `pickers`), the month grids, the day cells
  (40px, 44 on touch, sharing the width up to 44px; today ringed from our `data-current`; struck
  unavailable days) and `MonthPreview`, the still month the server renders (T0.1). The preview uses
  the same classes and the locale's calendar system and weekday order, and is `aria-hidden` and
  `inert`. Deviation: no `headingLevel`; React Aria always adds its own hidden `<h2>` naming the
  calendar and month and hides the visible month, so a level prop changed nothing. Values,
  defaults and the start month are read once (`useState`), as an input reads its default. 14 tests
  (`dates-calendars.test.tsx`), one rendering on the server in Pacific/Auckland and hydrating in UTC:
  no mismatch, then live.
- **T1.4 DatePicker, DateRangePicker:** the field frame with the calendar button over its end
  (44px tall); the calendar in our Popover, at most the screen less 12px each side. Checked at 320px
  in Chromium: popover 296px wide, cells 37.4 × 44px on touch, no sideways scroll. The dialog is
  named by the field's label (React Aria). `startName` and `endName` post both ends. 4 tests.
- **T1.5 TimeSlots:** React Aria's RadioGroup with the new RadioField and RadioButton; groups as
  `role="group"` named Morning, Afternoon (from 12:00), Evening (from 17:00) when the day has more
  than one; taken times disabled with a hidden ", taken"; 24-hour times padded (`09:30`), 12-hour
  ones not (`9:30 AM`); the zone label is the group's description. 8 tests.
- **T1.7 Stories and size:** `Dates.stories.tsx` ("Dates/Fields and calendars": fields, pickers, the
  picker open, calendars incl. en-US and Hebrew right to left, two months, ranges, slots), every one
  with today fixed at 10 March 2027. Server render: the ISO strings in the first HTML, the
  calendars as still hidden months, inline styles only React Aria's (hidden inputs, and each date
  segment's `caret-color` and `unicode-bidi`; for the README's CSP list).
  **Size: over the line.** Everything in `/dates` is **79.18 kB** (line 65), DatePicker alone
  **72.86 kB**; the app set (133.42) and `/site` (53.13) are unchanged. The spike's 55 kB counted
  React Aria's date parts bundled alone; real imports bring React Aria's shared code, its strings
  for 30-odd locales (about a fifth of the minified code), every calendar system (React Aria's own
  `createCalendar`), our Popover and fields, and tailwind-merge (through `cn`). For comparison, the
  main entry's ComboBox + NumberField + Slider line is 70.71 kB. Batch 2 should add about 6–8 kB.
  Raising the line is the owner's decision: asked 2026-12-20. **The owner raised it** ("Raise to 90
  kB (Recommended)"): everything in `/dates` 90 kB, DatePicker alone 75 kB, a Booking line (about
  60 kB) once it is built; the README tells apps how to drop unused languages with React Aria's
  build plugin.
- **Year menu for dates of birth (owner's request, 2026-12-20):** with `pickers`, the year menu
  lists every year from `minValue` to `maxValue` (1900–2027 is 128 entries), else 200 years round
  the shown year, stopped at the one bound given (a `maxValue` of today alone gives 1827–2027): one
  pick reaches any year, where React Aria's default 20 years meant paging. Bug found while checking:
  DatePicker and DateRangePicker opened their calendar on today even with a date chosen, because
  our starting month outranked the value in React Aria; it now applies only to an empty field.
  Story "DatePicker, date of birth". 4 tests. Menus 44px tall on touch, no sideways scroll at 390.
  `pickers` stays opt-in: a booking calendar needs no year menu.

## W2 Site parts
- **T2.1 toIcs and AddToCalendar:** `ics.ts` (pure): `toIcs`, `googleCalendarUrl`, `outlookComUrl`,
  `icsDataUrl`, `icsFileName`, `eventSpan`; `instantOf` in `dates.ts` turns the venue's wall time
  into the UTC moment, across summer-time changes (checked on Berlin's 28 March 2027 switch).
  DTSTAMP is the start, so one event always gives one file (server and browser agree); an all-day
  end is the day after; a timed event without a valid end lasts an hour; URLs other than http(s)
  or a path are left out. Outlook.com gets `startdt` in UTC with Z, so no `+` offset can be lost
  in the address (a known Outlook.com fault). AddToCalendar: a `<details>` whose summary has the
  secondary button look, then four TextLinks in the flow (44px on touch); without `icsUrl` the file
  is a `data:` link with `download`. Server-safe. 14 + 6 tests (`ics.test.ts`,
  `site-event-header.test.tsx`). Two bugs caught by them: a `';'` that escaped nothing, and accents
  splitting file names ('u-ber'). `/site` after T2.1: **54.46 of 55 kB**.
- **T2.2 Honeypot:** `Honeypot` (server-safe, exported from `/site`): a `div` with `sr-only` and
  `aria-hidden` round a labelled text input (`tabIndex={-1}`, `autoComplete="off"`, empty), the
  label the name capitalised by default. ContactForm and SignupForm render it only with
  `honeypot="…"`: without it they post exactly their old fields (tested). Tab skips it; axe clean.
  2 tests. `/site` 54.56 kB.
- **T2.3 EventList `price` and `when`:** `price` sits beside the status (a hidden dot between);
  `when` replaces the date line and is read by screen readers in place of the hidden full date (no
  `<time>` then); the tile still shows `start`. The status now sits in a one-line flex wrapper, the
  same height and width as before (geometry to confirm in W3). 2 tests.
- **T2.4 ZoneNote and Schedule:** `ZoneNote` (client, exported): `useSyncExternalStore` with a
  server snapshot of null, so it appears only after hydration; hidden when the visitor's zone keeps
  the same clock as the venue's all year (UTC offsets compared in January and July 2027, so Helsinki
  and Tallinn match; no clock read). `zoneCity` moved to `site/dates.ts` and `warnOnce` to
  `lib/warn.ts`, both re-exported from `dates/values.ts`, so `site` still never imports `dates`.
  `Schedule` (server-safe): sessions sorted by start then track, grouped by the day on the venue's
  clock, a day heading (`titleLevel`, a `<time>`) and session titles one level below. One DOM for
  both layouts: below 1024px (or a list day) each session is a ruled row, time then title, speakers,
  room; from 1024px a grid day carries `data-tracks` and each part `data-row-start`, `data-row-end`
  and `data-track`, placed by attribute rules in `site.css` (row line 1 the track names, time n line
  n + 1; up to 48 times and 6 tracks; `'all'` spans the tracks). Not a list element: the track
  names and time labels are hidden grid cells, which a list could not hold. A day shows as the list
  (with one warning in development) when tracks are missing or past 6, a session has no known track
  or no end after its start, it has past 48 times, or two sessions clash in one track. 8 tests
  (`site-schedule.test.tsx`), incl. a New York server render hydrating with no mismatch.
  **`/site` 55.79 kB, over 55: the owner raised the line to 58 kB** ("Raise to 58 kB
  (Recommended)", 2026-12-20).
- **T2.5 EventHeader:** ArticleHeader's frame (`data-hero="event"`, eight columns, optional
  HeroCover): the h1, lead, the date and time from `eventDates` in a `<time>` (a start it can't read
  shown as written), ZoneNote, place, status, then the main ButtonLink and AddToCalendar (both full
  width under 640px; AddToCalendar's summary now fills the width its fold is given). The calendar
  entry takes the title and place when they are plain text, else `calendar.title` and
  `calendar.place`; without a text title AddToCalendar is left out with a warning. `calendar={false}`
  hides it. 5 tests; the server HTML has no zone note and no inline style. `/site` **56.12 of 58 kB**.

## W2 /dates parts
- **T2.6 EventCalendar:** client, with the mount gate. Events are spread over every day they cover
  on the venue's clock (at most 92 days each); a day with events gets an `aria-hidden` dot (only in
  the month's own days; `relative` added to the shared cell styles, no box moves). React Aria won't
  name a cell "2 events" (T0.1), so the calendar's `aria-describedby` points at a `hidden` line
  listing the shown month's days with their counts ("Days with events: 12 March, 2 events; …"),
  updated from `onFocusChange` as the month changes; under the grid a live caption ("Friday 12
  March · 2 events", read with a comma) and the day's EventList rows, or "Nothing on this day". The
  first day with events from `today` on in the start month (`defaultMonth`, else that event's
  month) is picked at the start; without one, `empty` shows. Labels for every string. React Aria
  adds a hidden second "Next" for touch screen readers (tests click the first). 6 tests incl. an
  Auckland server render hydrating in UTC. `/dates` **82.02 of 90 kB** (EventList comes with it).
- **T2.7 Booking:** client, in `/dates`. A calendar (the mount gate; days off when not listed,
  fully taken or before `today`, else the venue's today after hydration), the chosen day's
  TimeSlots labelled with that day, ZoneNote, then Name and Email (required), Note, the app's
  `children`, the honeypot when asked, Book. The day starts on `defaultValues.date` when still free,
  else the first free day from today; the time on `defaultValues.time` when still free. `date`,
  `time` and `timeZone` post through hidden inputs, which keep their values through React's form
  reset. A missing time: an unnamed, hidden input carries a custom validity ("Choose a time"); its
  `invalid` handler cancels the browser's bubble, shows the message on the times and, when it is the
  form's first invalid control, focuses the chosen or first free time; React Aria's fields do the
  same, so no bubble shows and nothing is sent. The site's `errors` (date, time and the fields)
  follow ContactForm's rule: the first in error takes focus (the times for date or time), each
  clears once its field is edited, a new answer shows again. 8 tests.
  **Bug found and fixed in TimeSlots:** React Aria names an unnamed radio group itself, so its
  radios posted a made-up `react-aria-…` field in any form; without `name`, TimeSlots now sets
  `form=""` (React Aria's own trick for its hidden date input), and posts nothing. 1 test.
  Sizes: `/dates` **84.47 of 90 kB**; new line **Booking alone 50.00 kB, set at 52 kB** (the owner's
  decision named a Booking line of about 60 kB; the measurement came in lower).
- **T2.8 Stories and checks for W2:** `src/dates/Booking.stories.tsx` ("Site/Booking and events":
  BookAClass, AfterAFailedSend, EventMonth, Programme, ProgrammeAsList, EventPage, EventPageNoCover,
  ClassList; today fixed at 10 March 2027; invented names, towns only). `server-render.test.tsx`
  gains a batch 2 block: every new part renders, no `javascript:` URL runs (fed to icsUrl, the
  event url, Schedule's href, EventHeader's action), no inline style in the site parts or still
  months, the Add to calendar `<details>` closed with its `data:` file, the grid attributes, the
  booking's first free day and honeypot in the first HTML; the zone note renders nothing there.
  Sweep in Chromium (Storybook dev, all 16 new stories): axe clean at 1280; no sideways scroll at
  320 and 390 with touch, nor at 200% text at 390 and 1280; touch targets 44px (title links in
  headings as EventList's; NumberField's 42px buttons and the skip link are existing parts).

## W3 docs and release prep
- README: the `/dates` section (ISO values, today, date of birth, Booking, EventCalendar, React
  Aria's locale plugin with `enforce: 'pre'` as its docs show), the new `/site` parts with the
  `toIcs` route and honeypot recipes, the date fields' inline styles in the CSP list, and the event
  url rule in "Links from data". Changeset `wave-7-dates-and-booking.md` (minor, 0.5.0).
- **Fix from the security review (`6940823`):** `toIcs`'s text escape handled LF and CRLF only;
  now CR, LF and CRLF become `\n`, other control characters (`\p{Cc}` but tab) are dropped, and the
  event url is kept only without whitespace or control characters. One test tries a lone CR, NUL,
  ESC, NEL and a CRLF in the URL. The README asks Booking's sites to re-check the posted date and
  time.
- **Final check:** `npm run check` green: 442 tests (118 new in wave 7, none removed), check-dist
  60 client and 91 server-safe modules, every size line under its limit.

