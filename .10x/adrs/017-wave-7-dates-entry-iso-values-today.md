# ADR-017: Wave 7 dates entry, ISO strings at the boundary, today after the script, add to calendar without script, an opt-in honeypot

**Status:** Accepted (its last "Dependencies" line, "any further heavy group gets its own entry", is superseded for app parts by ADR-018; Decision 1, the `/dates` entry, is superseded by ADR-019)
**Date:** 2026-12-20
**Feature:** wave-7
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 7 (spec `2026-12-20-wave-7-design.md`) adds React Aria's date parts, a booking section, a
schedule, an event header, add to calendar and a honeypot. Five structural questions follow. Where
33 kB of calendar code lives when `/site` is at 53 of 55 kB and the app set at 133 of 150. What
values cross the package's edge, when React Aria works with `@internationalized/date` objects and a
Next.js Server Component can pass only plain values to a Client Component. How a calendar marks
"today" without the server's clock and the browser's disagreeing in the HTML. How "add to calendar"
works without third-party script. How forms gain spam protection without changing what existing
forms post.

## Decision
1. **A new entry, `@emilirgi/ui/dates`** (`src/dates/`), for DateField, TimeField, DatePicker,
   DateRangePicker, Calendar, RangeCalendar, TimeSlots, Booking and EventCalendar, with its own
   size line (65 kB for everything in it). `dates` may import `forms`, `overlays`, `lib` and `site`;
   `site` and the main entry never import `dates`. Schedule, EventHeader and AddToCalendar need no
   calendar code and join `site`.
2. **ISO strings at every public edge:** a date `YYYY-MM-DD`, a time `HH:mm` (`HH:mm:ss` with
   seconds), a date-time on the venue's clock `YYYY-MM-DDTHH:mm` or with `Z` or an offset for a
   moment, a range `{ start, end }`, several dates `string[]`. `@internationalized/date` becomes a
   direct dependency at React Aria's range and is used only inside; none of its types is exported.
   An unreadable string is empty, with one development warning.
3. **Today is never read from the clock during render.** The shown month comes from the value, the
   app's `today` or the first available date; the today mark and the past-days cut-off come from
   `today`, else from a value computed after mount in the part's `timeZone`.
4. **Add to calendar is a native `<details>` with four plain links**, opening in the page's flow.
   The `.ics` link is the app's `icsUrl`, or a `data:text/calendar` link built during render by the
   exported `toIcs()`; Google and Outlook.com links are plain URLs. No script, ours or anyone's.
5. **The honeypot is opt-in:** `honeypot="<field name>"` on ContactForm, SignupForm and Booking
   adds a field hidden from people and screen readers and out of the Tab order. Without the prop a
   form posts exactly the fields it posted before.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| The date parts in the main entry | One import path | The app set passes its 150 kB limit; every app pays | Owner chose a new entry |
| Booking and the schedule in `/site`, raise its limit | One site entry | `/site` to about 95 kB; every site page pays | Owner chose `/dates` for calendar code |
| `@internationalized/date` objects as values | Full date maths for apps | Not passable from a Server Component; a second package in every app's code | Owner chose ISO strings |
| Accept both strings and objects | Flexible | Two ways in the types and docs | More to test and explain |
| Let React Aria default to today | Less code | Server and browser HTML differ around midnight and across zones | Hydration warnings and a jumping month |
| Add to calendar as a Menu | Familiar pattern | Needs script; adds Menu code to `/site` near its limit | A disclosure does the job without script |
| A captcha | Stops more bots | Third-party script, a barrier for many people | Against the package's rules |
| Honeypot on by default | Protection without a change | Existing forms would post a new field; strict server validation could reject it | Compatibility first |

## Consequences

### Positive
- Pages without dates never load calendar code; `/site` and the app set keep their limits.
- Values pass from Server Components and land in FormData as strings the server can read.
- No hydration warnings from dates; the shown month is the same on the server and in the browser.
- Add to calendar and the schedule work with script off.

### Negative
- Two entries for a site with booking (`/site` and `/dates`).
- Apps that want date maths convert strings themselves (or add `@internationalized/date`).
- Today appears a moment after load unless the app passes `today`.

### Risks
- React Aria may mark today itself during render: T0.1 checks and neutralises it if so.
- A `data:` calendar file is handled less reliably on iPhones: the README recommends `icsUrl`.
- Two copies of `@internationalized/date` if the ranges drift: check-dist fails on two.

## Dependencies
- Builds on ADR-008 (minor releases before 1.0), ADR-011 (trusted publishing), ADR-015
  (ContactForm's contract, reused by Booking) and ADR-016 (event date rules, reused by Schedule,
  EventHeader and `toIcs`).
- Constrains W8–W11: any further heavy group gets its own entry the same way.

## Update 2026-12-20
The budget in Decision 1 was an estimate (React Aria's date parts bundled alone). Measured with the
real imports, `/dates` was 79 kB after batch 1; the owner raised its line to 90 kB and set
DatePicker alone at 75 kB. The decision itself (a separate entry, so other pages don't pay) stands.
Later the same day `/site` reached 55.79 kB with Schedule; the owner raised its line to 58 kB.

## Update 2026-12-20: built
Built as decided on branch `wave-7`. What the build added to the decision:
- **Today:** React Aria reads the clock in three places while it renders (the shown month, each
  cell's today mark, the cell's name), so the live calendar renders only after hydration and the
  server draws a still month of the same size (`MonthPreview`). The today ring is our own
  `data-current`.
- **The year menu** spans `minValue` to `maxValue` (100 years either side without bounds), and a
  picker opens on its chosen date, so a date of birth takes one pick (owner's request).
- **Form values:** the fields and Booking post through our own hidden inputs, which keep their ISO
  value through React's form reset; an unnamed TimeSlots posts nothing.
- **The calendar file** escapes every line break and drops control characters, and keeps a URL only
  without whitespace or control characters (security review, finding 1).
- **Sizes** (owner's decisions): `/dates` 90 kB, DatePicker alone 75, Booking alone 52, `/site` 58.
