# CTO: wave-7

**Date:** 2026-12-20 · **Spec:** `.10x/specs/2026-12-20-wave-7-design.md` (approved)

## Problem
No part of the package can pick a date or a time. Every booking, delivery-date or opening-hours
form, every event page and schedule is hand-built per project, and date input is where keyboard,
screen-reader, locale and time-zone bugs cluster. The parts have waited since wave 2.

## Build or buy
| Option | Verdict |
|---|---|
| A date-picker library (react-day-picker and the like) | No. A second component model and look beside React Aria; its own keyboard and locale rules. |
| Native `<input type="date">` | No. Its look and calendar can't be styled, it differs per browser, and it can't grey out chosen days. |
| A booking widget service | No. Third-party script and data storage; the package's rule is to send and store nothing. |
| **React Aria's date parts, already installed, in a new `/dates` entry** | **Yes.** Same model and checks as the rest; `@internationalized/date` already in the lockfile. |

## Tech direction
- One new direct dependency, `@internationalized/date`, at React Aria's range: it is already
  installed; making it direct pins it for our own code.
- A new entry keeps the 33 kB of calendar code off every site and app page that doesn't use it.
- ISO strings at the boundary so Server Components can pass values; the package converts inside.
- Booking posts to the app like ContactForm: no availability logic, no storage, no payments.
- Add to calendar needs no script: a disclosure and links; the app's `.ics` route via `toIcs()`.
- ADR-017 records the entry, the value rule, today after the script runs, and the opt-in honeypot.
