---
'@emilirgi/ui': patch
---

`@emilirgi/ui/site` now installs and loads correctly on macOS and Windows. Its opening-hours helpers
were built to `site/hours.js` beside `site/Hours.js`; on file systems that ignore case (the default
on both) the two became one file, so the entry failed to load and bundlers refused it. The helpers
now build to `site/opening-hours.js`. Nothing you import changes: `Hours` and the `Week`, `DayKey`,
`DayHours`, `TimeRange` and `SpecialDay` types come from `@emilirgi/ui/site` as before. The build
now fails if any two files in the package differ only in case.
