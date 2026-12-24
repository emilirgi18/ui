# Security: wave-12

**Date:** 2026-12-24 · **Branch:** `wave-12` · **Verdict:** Pass after one fix (a series keyed like
an object method ignored its own colour)

## Threat model
Wave 12 draws charts from rows an app passes, on the server and in the browser, and lets a visitor
read them by pointer and keys, download them as CSV, and pause a live one.

- **The data** can come from other people: category names, series keys from `seriesBy` (a town, a
  product, a user's name), labels, titles and values from a CMS, a spreadsheet or a socket.
- **The visitor** points, taps, presses keys, opens the table and downloads a CSV, then may open
  that CSV in a spreadsheet.
- **The package** makes no network call, keeps nothing, and takes no input but the app's props and
  the visitor's pointer and keys. Its risks are what it renders from the data, what the CSV carries
  into a spreadsheet, what the canvas reads, whether data can reach CSS, and what a huge or hostile
  data set costs the page.

## Review
- **HTML and injection:** no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `Function` or
  `insertAdjacentHTML` in `src/charts` (scanned). Titles, labels, categories, series names and
  values render as React text in SVG `<text>` and HTML; no `RegExp` is built from data; no links.
- **CSS from data:** none. A series' `color` and the `colors` map take slot numbers (1–8) that pick
  classes; no colour string, `url(` or style value from data reaches the page. No `style`
  attribute in server HTML or after hydration (tested, and counted in the harness), so a strict
  CSP needs nothing new: the harness page under `default-src 'self'; style-src 'self';
  script-src 'self'` logged no violation in Chromium or Firefox, before and after the script.
- **CSV:** cells starting with `=`, `+`, `-`, `@`, a tab or a carriage return get a leading `'`, so
  a spreadsheet shows them rather than running them (tested); quotes doubled, CRLF lines. The file
  name keeps letters, digits, spaces and hyphens from the title. The blob URL is made on click and
  revoked a second later.
- **Canvas:** draws only from the layer's own geometry and reads colours from hidden SVG probes
  with `getComputedStyle`; `getImageData` reads only a 1px canvas of its own (an untainted read).
  No image or font is loaded.
- **Object keys from data (finding, fixed):** `assignSlots` read `colors[s.key]` from a plain
  object, so a series keyed `constructor`, `toString` or `__proto__` read an inherited value and
  ignored the colour it asked for. It failed safe (the value never passed the 1–8 check, so the
  series took the next free slot), but it is fixed: own keys only (`Object.hasOwn`), with a test
  that failed before. Groups, buckets and lookups by data value are `Map`s.
- **Cost of the data:** the DOM table stops at 1,000 rows ("Showing 1,000 of N"; the CSV has
  every row); dense points move to a canvas past 5,000, or one dot a 4px cell in SVG before the
  script; lines are cut per pixel column. `useRollingData` bounds a live window by `keep` (500 by
  default) and `span`, and lands pushes once a frame, so a fast socket costs one render a frame.
  A 50,000-row scatter server-renders in 1.3 s cold and 0.5 s warm, into 0.68 MB of HTML: 0.25 MB is
  the table's first 1,000 rows, the rest about 4,200 thinned dots. An app sending that many rows to
  a server-rendered page should page or aggregate them on the server.
- **Live data:** the README's `EventSource` example reads the app's own path and passes parsed
  rows on; non-numeric values become gaps, never markup. Nothing is announced as values arrive.
- **Privacy:** no storage, cookies, telemetry or network calls in `src/charts` (scanned). Stories
  use invented towns, data centres and figures.
- **Dependencies:** none added; `package.json` gains only the `./charts` export.

Owner actions: none new. Deleting the `NPM_TOKEN` secret is still open.
