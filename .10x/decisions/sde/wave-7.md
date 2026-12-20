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
