# Engineering Manager: wave-7

**Date:** 2026-12-20 · **Branch:** `wave-7` · **Release:** 0.5.0, by merging the Version PR with the owner's word

## Plan: W0–W3, 20 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 Today and hydration: what React Aria's Calendar renders for today and the shown month; server render in one zone, hydrate in another | — |
| | T0.2 CheckboxField, RadioField and SwitchField against our props; Checkbox moved with its tests unchanged | — |
| | T0.3 The calendar popover at 320 and 390, and at 200% text | — |
| | T0.4 The `/dates` entry: exports, build, check-dist, a size line; one copy of `@internationalized/date` | — |
| W1 Date parts | T1.1 `values.ts` with tests in far zones | T0.4 |
| | T1.2 DateField, TimeField | T1.1 |
| | T1.3 Calendar, RangeCalendar | T0.1, T1.1 |
| | T1.4 DatePicker, DateRangePicker | T0.3, T1.2, T1.3 |
| | T1.5 TimeSlots | T1.1 |
| | T1.6 The chore: Checkbox, Radio, Switch | T0.2 |
| | T1.7 Tests and stories for W1; size measured, DatePicker line | T1.2–T1.6 |
| W2 Site parts | T2.1 `toIcs` and AddToCalendar | — |
| | T2.2 Honeypot in ContactForm and SignupForm | — |
| | T2.3 EventList `price` and `when` | — |
| | T2.4 ZoneNote and Schedule | — |
| | T2.5 EventHeader | T2.1, T2.4 |
| | T2.6 EventCalendar | T1.3 |
| | T2.7 Booking | T1.3, T1.5, T2.2, T2.4 |
| | T2.8 Tests and stories for W2 | T2.1–T2.7 |
| W3 Release prep | T3.1 Server render, README, size-limit, ADR-017 final, changeset; `check`, geometry against `3df9b81`, sweeps in Chromium and Firefox, 200% text | W1, W2 |

## Risks to the plan
- T0.1 or T0.2 may change T1.3 or T1.6 (fallbacks in the spec's §7).
- `/site` budget: measured after T2.1, T2.4 and T2.5.
