# SDE: dates-split

**Date:** 2026-12-21 · **Branch:** `dates-split` (from `main` at `4216c1c`) · **Commit:** `342ac73`

## Built
- `src/index.ts` exports `./dates/index.js`; `src/dates/index.ts` keeps the fields, calendars and
  TimeSlots and drops Booking and EventCalendar.
- `git mv` of `Booking.tsx`, `EventCalendar.tsx`, their tests and `Booking.stories.tsx` into
  `src/site/` (story title unchanged, so story ids are too); imports point at `../dates/` for
  TimeSlots, the calendar parts and the values. `src/site/index.ts` exports both.
- `package.json` drops `./dates`. Lint: `dates` joins `FOLDERS` and the app layers with edges to
  `forms/Field.js` and `overlays/Popover.js`; the rule caught `values.ts` re-exporting `zoneCity`
  from `site/dates.ts`, so `zoneCity` now lives in `lib/zone.ts` (both re-export it).
- Size lines: `/dates` gone; DatePicker alone reads `dist/index.js`, Booking alone
  `dist/site/index.js`; the owner raised the app set to 236 kB and `/site` to 82 kB.
- README: the parts table, the `/site` list, "Dates and booking", the React Hook Form sample and
  the CSP list. The wave 7 changeset describes the new homes and lines.

## Checked
- `npm run check` green: 560 tests; check-dist 77 client and 95 server-safe modules (`lib/zone`);
  app set 233.84 of 236, `/site` 79.17 of 82, DatePicker alone 72.8 of 75, Booking alone 49.88 of
  52, every other line unchanged.
- Story layouts against `4f4b643`, both measured the same minute: 471 shared views identical
  (Hours' "Open now" line follows the clock, so it only matches when measured together).
- No name clashes between the date exports and the main entry.

## Merged (2026-12-21)
Fast-forwarded into `main` with the `/site` case fix merged beside it (owner's word). The merged tree:
`npm run check` green, 563 tests, no case clashes in `dist`. One full run failed
`site-contact.test.tsx` "a success: announced" (the status was still empty); it passed alone three
times and on the rerun, and never failed before in this project's logs: a timing flake under load,
watched.
