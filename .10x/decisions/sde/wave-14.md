# SDE: wave-14

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-wave-14-design.md` · **ADRs:** ADR-025,
ADR-026 · **Branch:** `wave-14` (from `main` at `0ba59bc`)

## What was built

| Batch | Commit | What |
|---|---|---|
| D Dark | `fb4c4a2` | Both dark blocks in `tokens.css`: ground `#202023` (the owner's old site), surface `#2a2a2e`, lines and quiet fills from the text colour (`rgb(244 244 245 / 0.07, 0.14, 0.4)`), ink `#f4f4f5`, muted `#a1a1aa`, inks on colour `#202023`, chart-muted `#75757b`, chart-mid `#52525a`. Light theme and orange unchanged. Minor changeset |
| T Touch | `6b62502` | `@utility touch-target` in `base.css`: under `pointer: coarse` a centred `::after` of at least 44×44. Used where a control stays small to the eye: arrow TextLinks, ContactDetails' links, the empty cart link, TagGroup's Remove, Toast's action, NavMenu's links and trigger, SegmentedControl's segments, Breadcrumbs' links (rows 24px apart on touch). Grown instead: SideNav's chevron, NumberField and the quantity field (46px), Slider's thumb circle (40 → 44px). Minor changeset |
| F Forms | `01a7216` | FileUpload with `name` is the browser's own file input until hydrated (labelled, `accept`, `required`), then the same element hides and the drop zone shows; a file picked early is read in and checked. Slider and RangeSlider take `name`. ContactForm takes `encType` for URL actions. Minor changeset |
| C Content | `72faff2` | Pagination: `href` and `labels.page` as `{page}` patterns, `page` and `total` kept to whole pages. PeopleRow: `photo` optional (an initials circle when nobody has one, a 4:5 tile when some do), `titleLevel`. LogoRow: `logo` optional, the name as text. `titleLevel={2}` on FeatureGrid, Steps, FeatureRows, Pricing, FAQ, MediaCard. `initials()` moved to `src/lib`. New `PageTop` (server-safe). Minor changeset |
| R Recipes | `bb9c228` | The recipes drop their workarounds: ContactForm with `encType` and FileUpload as children (no `<noscript>` input); Pagination's pattern (`search-pagination.tsx` removed); PeopleRow without photos; LogoRow names; FeatureGrid `titleLevel={2}`; PageTop in the shell. README: dark values, touch screens, the new props, PageTop, FileUpload's CSP note, the one gap left |
| V fix | `361ed19` | With SiteHeader on the page the root's `scroll-padding-top` is the header, any AnnouncementBar and 1rem; Prose, FAQ and Changelog headings keep 0.5rem of their own. Patch changeset. Found in V (QA note) |
| V docs | `896286e` | README: the site parts that send no script render plain links |

## Deviations from the plan

- **PageTop draws its trail as plain links**, not with React Aria's Breadcrumbs. Breadcrumbs pulled
  4.9 kB of collection code into `/site` (113.6 of 109 kB). The plain trail has Breadcrumbs' look,
  `aria-current="page"` on the last item, the touch rule and no script, like SiteFooter's links.
- **PeopleRow's compact row with bios goes four across from 1280px** (`xl: 3`), so About's team of
  four fits one row at 1440.
- **Pagination with one page** still links page 1 to itself, as before; the test expects that.
- **Not planned: the scroll padding fix** (V fix above). It was there before this wave.

## Gaps left

The wave 13 list shrinks to one: **the package has no icon set** (integrations marks each tool with a
letter in a `Mark`; the README says so). NotFound's default `404` stays by decision (spec, "hold
to"): maintenance passes `code={null}`, which is the documented way, not a workaround.

## Debt

- **Size headroom.** `/site` is 108.89 of 109 kB (`main` 108.42) and the app set 243.56 of 244 kB
  (`main` 243.29). The next part added to `/site` needs its limit raised (an owner call) or
  something trimmed.
- **One flaky test.** `forms.test.tsx` "Select opens from the keyboard…" failed once in a full run
  (focus not back on the trigger); it passed three times alone and in every full run since.
