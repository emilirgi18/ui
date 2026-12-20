# QA report: @emilirgi/ui wave 7 (ships as 0.5.0)

**Date:** 2026-12-20 · **Branch:** wave-7 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint, format | Pass |
| Tests | 442 passed (324 before, unchanged; 118 for wave 7) |
| Contrast (tokens, light and dark) | Pass; no new pairs |
| check-dist | 60 client modules, 91 server-safe, exports complete (with `./dates`); one copy of `@internationalized/date` |
| publint / attw | Pass |
| Size (brotli) | First import 35.8 kB (45), Button 20.39 (25), Heading + Text + Wrap 8.77 (10), all app 133.42 (150), app frame 62.82 (65), ComboBox + NumberField + Slider 70.71 (80), CommandPalette 52.09 (60), ready-made cards 20.85 (24), PageHeader + SettingsSection + SaveBar 22.56 (26), /site 56.14 (58, raised from 55 by the owner), Section + SectionHead + RuledList 9.21 (10), SiteHeader with a menu 24.93 (30), server-safe blocks 24.17 (26), SignupForm 23.89 (27), wave 4 blocks 10.96 (13), Gallery 31.45 (35), ContactForm 24.29 (27), OnThisPage 9.54 (11), wave 6 server-safe parts 23.7 (26), **/dates 84.47 (90), DatePicker alone 72.91 (75), Booking alone 50.00 (52)** (new lines, the owner's) |
| Storybook build | Pass (157 stories) |
| Story sweep (`a11y-stories.mjs`, as in CI) | 157 stories × light and dark: 0 violations; the four browser guards silent |
| axe in Chromium, the 16 new stories | 0 violations at 1280 |
| Phones, Chromium | 320 and 390 on touch: no sideways scroll; taps 44px |
| 200% text, Chromium | 390 and 1280: no sideways scroll |
| Firefox (headless) | 16 new stories × 320, 390, 1440: no sideways scroll, nothing past the edge, no console errors |
| The picker at 320 | Popover 296px wide (12px from each edge); cells 37.4×44 on touch |
| Date of birth at 390 | Year menu 1900–2027; opens on the chosen April 1990 |
| Geometry against `main` (`3df9b81`) | 141 stories × 390, 820, 1440: identical but for three new boxes in the events story, over the old lines |
| Server render | Every new part; no runnable `javascript:` URL; no inline style but React Aria's listed ones; still months; ZoneNote waits for the browser |
| `npm audit --omit=dev` | 0 |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| DatePicker | Opened on today, not the chosen date | The start month only for an empty field |
| DatePicker | A date of birth took many presses of Previous (owner) | Year menu spans `minValue` to `maxValue` |
| `toIcs` | Semicolons not escaped | `'\;'` |
| `toIcs` | Accented titles split file names | Accent marks stripped |
| EventCalendar | A dot on the next month's spill-over day | `isOutsideMonth` |
| TimeSlots in Booking | An unnamed group posted `react-aria-…` | No form for an unnamed group |
| `toIcs` | A lone CR or a URL line break could start a line (security) | Every line break escaped, control characters dropped, such URLs left out |
| Budgets | `/dates` 79 over 65 kB; `/site` 55.79 over 55 | Limits 90 and 58 (owner) |

## Known, not fixed
React Aria's spoken "Today" follows the visitor's zone (README note).

## Not covered
Safari and iOS, real touch devices, screen readers on the calendar grid, importing the file into
Apple Calendar and Outlook desktop, the Google and Outlook.com pages themselves, right-to-left, axe
in Firefox, and a real booking endpoint.
