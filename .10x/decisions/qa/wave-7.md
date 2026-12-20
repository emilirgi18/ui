# QA: wave-7

**Date:** 2026-12-20 · **Verdict:** Pass (report: `reviews/2026-12-20-wave-7-qa-report.md`)

## Strategy
Risk first: dates are where server and browser disagree (zones, midnight, summer time), where a
form posts the wrong string, and where a phone runs out of width. So the weight is on values,
hydration, posting and narrow screens; looks are checked against `main` by geometry.
- **Behaviour, in jsdom:** 118 new tests (442 in all; none changed or removed). Values 14 (strict
  ISO, far zones, a summer-time change, the Buddhist calendar, round trips); fields 14 (posting,
  reset, the year menu spanning the bounds, pickers opening on the chosen date); calendars 14 (one
  rendered on the server in Auckland and hydrated in UTC: no mismatch); pickers, slots (an
  unnamed group posts nothing), EventCalendar 6, Booking 8 (posts date, time and zone; errors focus
  the times; the edited-field rule), the choice parts' prop routing, `toIcs` and the links 15
  (escaping, folding at 75 octets, all-day ends, a lone CR and a URL line break), AddToCalendar 6,
  EventHeader 5, Schedule 8 (grid placement and every fallback), the honeypot 2, EventList 2,
  server render 7.
- **Server render:** every new part rendered with `renderToString`; `javascript:` fed to every URL
  prop; no inline style but React Aria's listed ones; the calendars draw still months; Booking's
  first free day and the honeypot in the first HTML; ZoneNote renders nothing until the browser.
- **Real browser, Chromium (Storybook):** the 16 new stories: axe clean at 1280; no sideways scroll
  at 320 and 390 on touch, nor at 200% text at 390 and 1280; tap targets 44px on touch (the
  title links inside headings follow EventList's rule; NumberField's 42px steppers and the skip
  link are existing parts). The picker at 320: popover 296px wide, cells 37.4×44. The date-of-birth
  picker at 390: years 1900–2027, opening on April 1990. The programme grid at 1280 (tracks side by
  side, the all-tracks rows full width) and as a list on a phone; the event page and its open
  "Add to calendar" on a phone.
- **Real browser, Firefox (headless, WebDriver BiDi):** the 16 new stories at 320, 390 and 1440
  (48 views): no sideways scroll, nothing past the edge, no console errors.
- **The project's story sweep** (`scripts/a11y-stories.mjs`, as CI runs it): 157 stories × light and dark, 0 violations; none of the four browser guards fired (hidden-drawn, sideways at 320, sideways and spill at 200% text).
- **Geometry against `main` (`3df9b81`):** 141 shared stories × 390, 820, 1440 (423 views): 420
  identical; the events story has three new boxes (the status wrapper EventList gained for
  `price`), laid exactly over the old status lines, and nothing moved.

## Quality gates
`npm run check` green at each commit and after the fix (442 tests; check-dist 60 client and 91
server-safe modules). Sizes: `/dates` 84.47 of 90, DatePicker alone 72.91 of 75, Booking alone
50.00 of 52, `/site` 56.14 of 58, app set 133.42 of 150; every other line unchanged. No new tokens
or contrast pairs.

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | DatePicker | Opened on today, not on the chosen date (a date of birth showed this month) | Fixed: the start month only for an empty field |
| 2 | DatePicker | Reaching a date of birth took many presses of Previous (owner's report) | Fixed: the year menu spans `minValue` to `maxValue` |
| 3 | `toIcs` | Semicolons not escaped (`'\;'` escaped nothing) | Fixed, tested |
| 4 | `toIcs` | Accented titles split file names ("u-ber") | Fixed: marks stripped |
| 5 | EventCalendar | A dot on the next month's spill-over day | Fixed: `isOutsideMonth` |
| 6 | Booking / TimeSlots | An unnamed TimeSlots posted `react-aria-…` with the time | Fixed: no form for an unnamed group |
| 7 | `toIcs` | A lone CR or a URL line break could start a line (security review) | Fixed, tested |
| 8 | `/dates`, `/site` budgets | 79 over 65 kB; 55.79 over 55 | Limits 90 and 58 (owner) |

## Known, not fixed
React Aria's "Today" in a cell's spoken name follows the visitor's own zone, which can be a day off
the venue's ring when zones differ by many hours (README note; not settable from props).

## Not covered
Safari and iOS (the `data:` calendar file), real touch devices, screen readers (VoiceOver, NVDA,
TalkBack) on the calendar grid, importing the file into Apple Calendar and Outlook desktop,
opening the Google and Outlook.com links (external sites), right-to-left, axe in Firefox, and a
real booking endpoint.
