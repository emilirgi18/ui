# Security: wave-8

**Date:** 2026-12-21 · **Branch:** `wave-8` · **Verdict:** Pass, two findings fixed

## Threat model
Wave 8 adds parts that take a person's own input and hand it to the app: **files** (FileUpload,
posted with the form or given to the app's code), **tags** and a **colour** (posted as hidden
inputs), a **wizard** whose Next runs the app's check in the browser, and **rows with links**
(ListView, Tree, DataTable) whose data often comes from other people (a shared folder, an order
list). New ways in: drops and pastes onto the page, drag data leaving the page, a width the app
reads back from a cookie, and an optional peer dependency (`react-hook-form`). The package still
sends nothing, stores nothing and loads nothing.

## Review
- **Row links (finding 1, test added):** React Aria's rows open their own links, so React's
  `javascript:` guard doesn't apply. ListViewItem and TreeItem pass `href` through `safeHref`, and
  DataTable's `rowHref` reaches Table's `Row`, which does the same. Nothing tested it for the new
  rows; the server-render test now feeds `javascript:alert(1)` to all three (and to a virtual
  table) and fails without `safeHref`.
- **The inspector's width (finding 2, fixed):** the README tells apps to keep the width as they
  keep `collapsed`, in a cookie. A cookie is the visitor's to change; a value that parsed to `NaN`
  wrote `--inspector-w: NaNpx` and the column lost its width. `clampInspector` now falls back to
  320px for any non-finite number (tested). The value only ever reaches a CSS variable through
  React's style object, clamped to 280–560.
- **Files:** FileUpload never sends anything. `accept`, `maxSize` and `maxFiles` are checks for
  people, and a post can carry any file, so the README now says to check the type by content, the
  size and the count on the server. Drops keep only file items (`isFileDropItem`; folders and text
  are ignored); pastes go through the same path. Names are shown as text. Previews use
  `URL.createObjectURL`, revoked when a file is removed or the field unmounts; an SVG in an `<img>`
  runs no script. Previews are opt-in and need `img-src blob:` (README).
- **Wizard:** Next awaits the app's `onNext` in the browser only; the README now says to check every
  step's fields on the server. Hidden panels post their fields, by design (ADR-018).
- **Tags and colour:** posted one hidden input per tag and `#rrggbb` from `normalizeHex` (anchored
  regular expressions); free text is refused in words and never posted. Swatch colours come from
  the app's props through React Aria's colour parser into a style object.
- **Search and sort:** the DataTable search folds accents with a fixed pattern and matches words
  with `includes`; no regular expression is built from what people type. Sorting uses
  `Intl.Collator`.
- **Drag data:** reordering puts only the row's id on the drag (`text/plain`); a row dragged out
  of the page carries that id and nothing else. The lists accept no drops from outside (no
  `onInsert` or root drop).
- **React Hook Form adapter:** adds no input path of its own; values keep their kinds. Only
  `src/react-hook-form` may import `react-hook-form` (lint), and check-dist fails if another
  module in `dist` does.
- **Injection:** no `innerHTML`, `eval`, `Function` or `RegExp` from data in the new parts.
- **CSP:** the new inline styles (React Aria's and the list heights, the inspector width) are listed
  in the README and pinned by the server-render test; long lists place rows only after the page
  runs.
- **Dependencies:** production dependencies unchanged. `react-hook-form` `^7.55.0` is an optional
  peer, and 7.94.0 a dev dependency (MIT, no dependencies, no install scripts, locked by
  integrity; downloaded with the owner's word). `npm audit --omit=dev`: 0.
- **Privacy:** no telemetry or storage; the new stories use invented names, towns only, `.example`
  addresses and no phone numbers.

## Accepted
- A file name can hold right-to-left override characters that make a name ending in ".exe" read as
  one ending in ".pdf" (U+202E). FileUpload shows only files the person picked themselves;
  `acceptsFile` checks the real name. Apps that list other people's uploads should show names their
  server has cleaned.

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
