# Wave 7: dates and booking — design spec

**Date:** 2026-12-20 · **Status:** Design approved by the owner 2026-12-20; spec for review
**Feature slug:** `wave-7` · **Follows:** `2026-12-14-wave-6-design.md` and
`decisions/product-manager/roadmap.md` · **Release:** 0.5.0

## 1. Purpose

0.4.0 gave a small company its marketing pages, but nothing on them can pick a date: no date or
time field, no calendar, no way to book a slot, no schedule for an event. The date parts have been
on every spec's "After that" list since wave 2. Wave 7 adds them, and the site parts that need them:
- **App parts** (a new `@emilirgi/ui/dates` entry): DateField, TimeField, DatePicker,
  DateRangePicker, Calendar, RangeCalendar, TimeSlots.
- **Booking and events:** a booking section (a day, a slot, a short form), an event month view, a
  schedule with tracks, an event's header, add to calendar, and a class list as an EventList recipe.
- **Spam protection:** an opt-in honeypot field for the three forms.
- **Chore:** move off React Aria's deprecated `Checkbox`, `Radio` and `Switch`.

Every default stays today's look and nothing is renamed: a site that upgrades and changes nothing
looks and posts the same.

## 2. Decisions from brainstorming (2026-12-20)

"Owner" marks the owner's answers; "proposed" marks defaults for the owner to confirm in review.

| Question | Answer |
|---|---|
| How to build and release | One wave in two batches on one branch: the date parts and the chore, then the site parts that use them; one release, 0.5.0 (owner) |
| Values | ISO strings in and out; the package converts inside (owner) |
| Whose clock | The venue's, labelled ("Tallinn time") when the visitor's zone differs (owner) |
| How booking picks a time | A month calendar with full days greyed out, then the day's slots, then a short form (owner) |
| What the booking form holds | Name and email built in, an optional note, room for the app's own fields; sends date, time and zone with them (owner) |
| Schedule with parallel sessions | From 1024px one column per track, a long session spanning its rows; below that a list by time, each session labelled with its room (owner) |
| Where the `.ics` file comes from | The app's URL when given; otherwise built in the page. A `toIcs()` helper for the app's route (owner) |
| Where the parts live | The calendar parts, Booking and EventCalendar in a new `/dates` entry with its own 65 kB limit; Schedule, EventHeader, AddToCalendar and the EventList additions in `/site`, its limit unchanged (owner) |
| A separate class list | None: EventList already has a place, a status and an action; it gains `price` and `when` (owner approved the design) |
| Honeypot | Opt-in by a `honeypot` prop naming the field, so existing forms post exactly as before (proposed) |
| "Today" in calendars | Marked after the page's script runs unless the app passes `today`, so server and browser HTML match (owner approved the design) |
| AddToCalendar without script | A native `<details>` holding plain links; the built-in `.ics` is a `data:` link, so it needs no script (proposed) |

## 3. Components

| # | Part | Entry | Built on | Server-safe |
|---|---|---|---|---|
| 1 | `DateField` | dates | React Aria DateField | no |
| 2 | `TimeField` | dates | React Aria TimeField | no |
| 3 | `DatePicker` | dates | React Aria DatePicker, our Popover look | no |
| 4 | `DateRangePicker` | dates | React Aria DateRangePicker | no |
| 5 | `Calendar` | dates | React Aria Calendar | no |
| 6 | `RangeCalendar` | dates | React Aria RangeCalendar | no |
| 7 | `TimeSlots` | dates | React Aria RadioGroup | no |
| 8 | `Booking` | dates | Calendar, TimeSlots, forms' fields, ActionSettled | no |
| 9 | `EventCalendar` | dates | Calendar, EventList | no |
| 10 | `Schedule` | site | Grid, dates.ts | yes |
| 11 | `EventHeader` | site | HeroCover, AddToCalendar | yes |
| 12 | `AddToCalendar`, `toIcs` | site | `<details>`, links | yes |
| — | EventList: `price`, `when` | site | — | yes |
| — | `honeypot` prop | site | ContactForm, SignupForm, Booking | — |
| — | Checkbox, Radio, Switch internals | main | CheckboxField + CheckboxButton and the like | no change |

### 3.1 Values and shared props (every `/dates` part)
- **Strings:** a date `'2027-03-12'`; a time `'10:00'` (`'10:00:30'` with seconds); a date-time
  `'2027-03-12T10:00'` on the venue's clock, or with `Z` or an offset for a moment (as EventList); a
  range `{ start, end }`; several dates `string[]`. `onChange` gives the same form, or `null`.
- **Unreadable strings** count as empty, with one `console.warn` in development.
- **`locale`** (default `'en-GB'`, as the site parts) sets the order of segments, the first day of
  the week and the 12- or 24-hour clock; `firstDayOfWeek` and `hourCycle` override.
- **`today`** (a date string): marks today and, where a part greys out past days, sets the cut-off.
  Without it, today is worked out after the page's script runs, in `timeZone` where the part has
  one, else the browser's zone. The shown month never depends on the server's clock: it is the
  value's month, else `today`'s, else the first available date's.
- **Field parts** take forms' `label`, `description` and `errorMessage` and look like `TextField`
  (label above, the error under the field, linked for screen readers); `name` puts the ISO string
  in the form's data.
- `@internationalized/date` is a direct dependency at React Aria's range (`^3.12.4`), used only
  inside: no type of it appears in the package's API.

### 3.2 DateField and TimeField
```tsx
<DateField label="Date of birth" name="born" defaultValue="1990-04-02" />
<TimeField label="Opens at" name="opens" value={time} onChange={setTime} hourCycle={24} />
```
- Segments edited by typing or the arrow keys, as React Aria does; `minValue`, `maxValue`,
  `isRequired`, `isDisabled`, `isReadOnly`.
- TimeField: `granularity` `'hour' | 'minute'` (default) `| 'second'`.

### 3.3 DatePicker
```tsx
<DatePicker label="Delivery date" name="delivery" minValue="2027-01-04"
  unavailable={(date) => isSunday(date)} />
```
- DateField with a calendar button; the calendar opens in the package's popover look and fits a
  320px screen.
- `unavailable`: a `string[]` of dates or a function of a date string; such days are greyed out and
  can't be chosen, and a typed one shows the field's error.
- `granularity="minute"` adds the time: the value becomes `'2027-03-12T10:00'`.
- `visibleMonths` 1 (default) or 2 (two months side by side from 768px).

### 3.4 DateRangePicker
```tsx
<DateRangePicker label="Your stay" startName="arrive" endName="leave"
  defaultValue={{ start: '2027-06-10', end: '2027-06-13' }} visibleMonths={2} />
```
- Start and end fields with a range calendar; `minValue`, `maxValue`, `unavailable` (a range can't
  cross an unavailable day), `visibleMonths`.

### 3.5 Calendar and RangeCalendar
```tsx
<Calendar aria-label="Pick a day" value={day} onChange={setDay} unavailable={full} />
<Calendar selectionMode="multiple" defaultValue={['2027-03-02', '2027-03-09']} aria-label="Days off" />
<RangeCalendar aria-label="Dates" value={range} onChange={setRange} />
```
- A heading with the month and year, back and next buttons, and React Aria's month and year
  pickers; 44px day cells; today marked; unavailable days greyed and struck for screen readers
  ("unavailable").
- Calendar: `selectionMode` `'single'` (default) or `'multiple'` (the value is `string[]`).

### 3.6 TimeSlots
```tsx
<TimeSlots label="Times on Tuesday 12 March" name="time" timeZoneLabel="Tallinn time"
  slots={['09:00', '09:30', { time: '10:00', taken: true }, '14:00']} />
```
- One day's times as buttons, one choice, arrow keys between them, `name` for the form.
- Grouped under "Morning", "Afternoon" (from 12:00) and "Evening" (from 17:00) when the day has more
  than one group; `groups={false}` turns it off. Each group is a wrapping grid of 44px buttons.
- A slot is a `'HH:mm'` string or `{ time, label?, taken?, note? }`; a taken slot is greyed out,
  can't be chosen and is read as "taken".
- `timeZoneLabel` shows under the slots; `empty` shows when the day has no slots ("No times left on
  this day"); times are formatted by `locale` and `hourCycle`.

### 3.7 Booking (site section, in `/dates`)
```tsx
<Booking timeZone="Europe/Tallinn" availability={days} action={book}
  message={state.message} tone={state.tone} errors={state.errors} honeypot="website">
  <NumberField label="People" name="people" defaultValue={2} minValue={1} maxValue={8} />
</Booking>
```
- `availability: { date, slots }[]` from the app: a day not listed, or with every slot taken, is
  greyed out; days before today are off. The package never works out availability.
- From 1024px the calendar on the left and the chosen day's `TimeSlots` on the right; below that,
  stacked. Under them, the form: name and email (required), an optional note, then the app's
  `children`, then the button ("Book").
- The first day with a free slot is chosen at the start; its month is shown.
- Posts `date`, `time` and `timeZone` with the fields to `action` (a URL or a React action), like
  ContactForm. Pressing Book with no slot shows "Choose a time" on the slots and moves focus there.
- `message`, `tone`, `errors` (also for `date` and `time`), `defaultValues`, `labels`, `buttonLabel`,
  `note`, `today`, `locale`: as ContactForm. After a failed send the chosen day and slot stay, and an
  error clears once its field is edited (ContactForm's rule).
- The zone label ("Times are Tallinn time") shows when the visitor's zone differs, after the page's
  script runs. The city comes from the IANA name (`Europe/Tallinn` → "Tallinn",
  `America/Argentina/Buenos_Aires` → "Buenos Aires"); `labels.zone` overrides.
- The calendar and slots need script; the README says so and suggests a link to the venue's phone
  page or email as the fallback.

### 3.8 EventCalendar (in `/dates`)
```tsx
<EventCalendar events={events} timeZone="Europe/Tallinn" titleLevel={3} empty="Nothing this month" />
```
- Takes EventList's `events`. A month grid where each day with events is marked (a dot, and "2
  events" for screen readers); an event over several days marks each of them.
- Picking a day lists its events under the grid as EventList rows; at the start the first day with
  an upcoming event in the shown month is picked. `defaultMonth` (`'2027-03'`) sets the start month.

### 3.9 Schedule (in `/site`)
```tsx
<Schedule timeZone="Europe/Tallinn" tracks={[{ id: 'a', name: 'Main hall' }, { id: 'b', name: 'Studio' }]}
  sessions={sessions} titleLevel={3} />
```
- A session: `{ id, title, start, end, track?, room?, speakers?, href? }`; `start` and `end` are
  date-times on the venue's clock; `track: 'all'` (a keynote, lunch) spans every column.
- Sessions are grouped by day, each day under a heading (`titleLevel`), dates in `locale`.
- From 1024px, with `tracks`: times down the left, one column per track; a session's rows run from
  its start to its end. Sessions in one track must not overlap: if they do, a warning in development
  and that day shows as the list. The grid holds up to 6 tracks and 48 start or end times a day
  (rows are set by attributes, not inline styles); a larger day shows as the list.
- Below 1024px, or without `tracks`: one list by start time; each session shows its time, title,
  speakers and its room (the track's name, or `room`).
- Server-safe: times are formatted with `timeZone`, never the server's clock. The zone note ("Times
  are Tallinn time", when the visitor's zone differs) is the shared client `ZoneNote` above the
  first day.

### 3.10 EventHeader (in `/site`)
```tsx
<EventHeader title="Spring market" lead="Forty makers in the old tram depot."
  start="2027-04-17T10:00" end="2027-04-17T17:00" timeZone="Europe/Tallinn" place="Telliskivi, Tallinn"
  status="Free entry" action={{ label: 'Get a free ticket', href: '#tickets' }}
  calendar={{ icsUrl: '/events/spring-market.ics' }} photo={cover} />
```
- One event's first screen, like ArticleHeader: the `h1`, the lead, the date and time (the venue's,
  with the zone label when the event's zone isn't the visitor's: that part runs after the page's
  script), place, status, the main action, `AddToCalendar` (`calendar={false}` hides it), and an
  optional cover the screen's edge cuts (HeroCover).
- The zone note is a small client part inside it (`ZoneNote`, internal, shared with Schedule and
  Booking); the rest of the header renders on the server.

### 3.11 AddToCalendar and toIcs (in `/site`)
```tsx
<AddToCalendar event={{ title, start, end, timeZone, place, url }} icsUrl="/events/market.ics" />
// app route: return new Response(toIcs(event), { headers: { 'content-type': 'text/calendar' } })
```
- A native `<details>`: its summary is a button-look "Add to calendar"; open, four links show under
  it, in the page's flow (not floating over the page, so nothing needs closing): Apple Calendar and
  Outlook (the `.ics` file), Google Calendar and Outlook.com (their web pages, plain links built from
  the event, opening in a new tab). No script, ours or anyone's.
- Without `icsUrl` the `.ics` link is a `data:text/calendar` link with `download`, built on the
  server or in the page: no script needed. The README recommends `icsUrl`, which iPhones handle
  better.
- `toIcs(event)`: one VEVENT; times in UTC from `timeZone` (no VTIMEZONE block); an all-day event
  uses `VALUE=DATE`; text escaped and lines folded as RFC 5545 asks; `UID` from `event.uid` or the
  title and start.

### 3.12 EventList additions
- `price?: ReactNode` beside the status ("€25").
- `when?: ReactNode` replaces the written date line ("Tuesdays from 3 March, 6 weeks"); the date tile
  still shows `start`. A class list is then a story and a README recipe.

### 3.13 Honeypot (ContactForm, SignupForm, Booking)
- `honeypot="website"` adds a text field of that name, visually hidden, `aria-hidden`, out of the Tab
  order and without autofill. A person never fills it; a bot often does. The app drops a post where
  it isn't empty; the README shows the two-line check.
- Off by default: an existing form posts exactly the same fields as before.

### 3.14 The chore: Checkbox, Radio, Switch
- Inside, `Checkbox` becomes `CheckboxField` + `CheckboxButton`, and the same for `Radio` and
  `Switch`. Their props, looks and exports stay; every existing test and story geometry stays the
  same. Our `CheckboxProps` is React Aria's `CheckboxProps` today: if the new parts' props differ,
  the old type is kept as our own so no app's code breaks.

## 4. Architecture changes
- **Home:** a new `src/dates/` with its `index.ts`, built to `dist/dates/` and exported as
  `@emilirgi/ui/dates`; the README's `@source` line already covers it. Schedule, EventHeader and
  AddToCalendar join `site`.
- **ADR-017** records the `/dates` entry and its budget, ISO strings at the boundary, today after the
  script runs, AddToCalendar without script, and the opt-in honeypot.
- **Dependencies:** `@internationalized/date` `^3.12.4` (already in the lockfile under React Aria);
  check-dist confirms one copy.
- **CSS:** day cells, slots and the schedule grid with Tailwind classes; any shared rule goes to
  `site.css` (the schedule grid) or `styles.css` (the calendar); no new tokens. Today, the selected
  day, unavailable days and taken slots use existing colour pairs, checked by the contrast script.
- **Server-safe:** Schedule, EventHeader, AddToCalendar (Schedule and EventHeader hold the small
  client `ZoneNote`); check-dist's lists grow with them, with `ZoneNote` and with every `/dates` file
  as a client module.
- **Inline styles (CSP):** none planned; the schedule's rows use classes or CSS grid lines set by
  attributes, not `style`. The server-render test checks every new part.
- **Strings:** every visible word is a prop with an English default ("Choose a time", "Morning",
  "Afternoon", "Evening", "Times are {city} time", "No times left on this day", "Add to calendar",
  "Apple Calendar", "Google Calendar", "Outlook", "Outlook.com", "Book", "Name", "Email", "Note");
  dates, times and counts follow `locale`.
- **size-limit:** new lines for everything in `/dates` (65 kB) and DatePicker alone (measured after
  batch 1); `/site` stays at 55 kB (53.13 used). If `/site` passes it, AddToCalendar and Schedule
  are slimmed first; raising it is the owner's decision.

## 5. Quality gates
The v1 gates apply to every new part: keyboard tests, axe in light and dark, stories with every
variant in both themes and clean in the sweep (all four browser guards, 200% text included), the
server-render test. Plus:
- **Unchanged by default:** every existing story keeps its geometry at 390, 820 and 1440 against a
  build of `main` at `3df9b81` (0.4.0); every existing test passes unchanged; ContactForm and
  SignupForm post the same fields without `honeypot`.
- **Values:** each part takes and gives the ISO forms of §3.1; an unreadable string is empty with
  one warning; `name`, `startName` and `endName` put ISO strings in FormData.
- **Locale:** `en-GB` (Monday first, 24 hours), `en-US` (Sunday first, 12 hours), `et-EE`, and one
  right-to-left locale; `firstDayOfWeek` and `hourCycle` override.
- **Server and browser agree:** a server render in `Pacific/Auckland` hydrated in `UTC` (and the
  reverse) gives no mismatch warning for Calendar, DatePicker, Booking and EventCalendar.
- **Phones:** the calendar popover and RangeCalendar fit 320px; DatePicker and Booking usable at 390
  with 200% text.
- **TimeSlots:** arrow keys, one choice, taken slots skipped and announced; groups split at 12:00 and
  17:00.
- **Booking:** posts `date`, `time`, `timeZone`, the fields and the app's own; "Choose a time" with
  focus on the slots; full and past days off; the choice kept after a failed send; the zone label
  only when zones differ; the honeypot posts empty.
- **Schedule:** spans right for long sessions and `'all'`; overlapping sessions fall back to the list
  with a warning; the list below 1024px; times right for a venue far from UTC.
- **AddToCalendar and toIcs:** CRLF lines, folding at 75 octets, escaped text, UTC times, all-day
  events; the Google and Outlook.com links carry the right times; works with script off (the
  disclosure and the `data:` link).
- **EventCalendar:** multi-day events mark each day; picking a day lists its events; far time zones.
- **The chore:** existing Checkbox, Radio and Switch tests unchanged; their stories' geometry
  unchanged.
- **Focus rings** on every new control; 44px targets for days, slots and links.
- **Release:** a minor changeset; merged into `main` and pushed only with the owner's word; 0.5.0
  published by merging the Version PR, only with the owner's word.

## 6. Not in wave 7
- **Later (roadmap):** W8 app data and input, W9 shop and places, W10 docs and updates, W11
  accounts, charts.
- **Not planned:** repeat rules beyond EventList's written `when`; working out availability;
  payments or deposits; a time-zone picker; reminders and emails; a waiting list; holding a slot
  while the form is filled in; recurring events inside `toIcs` (RRULE).

## 7. Risks

| Risk | Mitigation |
|---|---|
| React Aria's calendar reads today's date while rendering, so server and browser HTML differ around midnight | The shown month is always set from a value, `today` or the first available date; today is marked after the script runs; a test renders in one zone and hydrates in another. Spike first |
| `CheckboxField` and friends don't take every prop `Checkbox` did | Spike first; keep our own props type; if a behaviour can't be kept, stay on the deprecated parts for this wave and record why |
| The calendar popover is too wide for 320px | 44px cells make a 308px grid; spike measures it; fallback: the calendar opens in the Drawer on phones |
| `/site` passes 55 kB | AddToCalendar uses `<details>` and links, not Menu; measured after each part; the owner decides on a raise |
| Two copies of `@internationalized/date` | The same version range as React Aria; check-dist fails on two copies |
| The built-in `.ics` (`data:` link) on iPhones | The README recommends `icsUrl` with `toIcs`; no iPhone is available to test (Not covered) |
| Zone labels from IANA names read oddly | The last part of the name with underscores as spaces; `labels.zone` overrides |
| Schedule rows from minute-level times make a tall grid | Rows only at the times sessions start or end; checked with a 3-track, 2-day story |

## 8. Order of work (Planning sets it)
1. **Spike:** today and hydration; the Checkbox, Radio and Switch move; the calendar popover at
   320px; the `/dates` entry built and measured.
2. **Batch 1, the date parts:** values helpers, DateField, TimeField, Calendar, RangeCalendar,
   DatePicker, DateRangePicker, TimeSlots; the chore. Size measured; the DatePicker line set.
3. **Batch 2, the site parts:** AddToCalendar and `toIcs`, the honeypot, EventList's `price` and
   `when`, Schedule, EventHeader, EventCalendar, Booking.
4. **Release prep:** stories, README (a dates section, the booking, class list and `.ics` route
   recipes, the honeypot check), size-limit, server render, ADR-017, the changeset; merged and pushed
   with the owner's word; then 0.5.0 published by merging the Version PR, with the owner's word.
