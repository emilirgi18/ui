# Senior Engineer: wave-6

**Date:** 2026-12-14

## Approach per task
- **Date helper (`src/site/dates.ts`, not exported):** `isInstant(iso)` is a trailing `Z` or
  `±hh:mm`. An instant formats with `Intl.DateTimeFormat(locale, { …, timeZone })`; a wall-clock
  value is split into its numbers, built with `Date.UTC` and formatted with `timeZone: 'UTC'`.
  Helpers: `longDate` ("30 November 2026"), `tileParts` (short month, day via `formatToParts`),
  `timeText` ("10:00"), `rangeText` (same day: "12 March 2027, 10:00–16:00"; a span: "12–14 March
  2027" or "30 March – 2 April 2027"). Tests run the same values with `TZ` set far east and west.
- **Stretched-link card (PostList, ProjectGrid):** the card is `relative`; the title's `<a>` gets
  `after:absolute after:inset-0`, so the whole card is its hit area and its name is the title. The
  ring goes on the card with `has-focus-visible:` outline classes and the link has
  `outline-none`. motion.css's linked-photo zoom gains
  `:is([data-slot='post'], [data-slot='project']):has(a:hover)` in its selector list (an extension
  of the existing rule, per ADR-004).
- **PostList:** `layout` on `data-layout`. The grid is the 12-column Grid (`{base:12, sm:6, lg:4}`); with
  `featured` the first card spans 12 and is a two-column inner grid from 1024px. The rows are
  `RuledList` and `RuledRow` with TimelineList's date column. The excerpt uses `line-clamp-2`.
- **ArticleHeader / CaseHeader:** a `section.hero`, as CentredHero, whose words come first and whose
  cover takes the rest of the screen with `min-h-0` and `object-cover`, cut by the bottom. Without a
  cover, `ArticleHeader` drops the `hero` height class (`data-cover="none"`). CaseHeader's facts
  are a `dl` with `grid` rows; the figures reuse FigureBand's value and label styles.
- **Prose:** rules in site.css's `@layer components` under `:where([data-slot='prose'])`. Flow
  spacing with `> * + *`; `h2` at `text-h3` size, `h3` at `text-h4`; `max-width: 68ch` on the box;
  `pre` and tables `overflow-x: auto` with `display: block` on the table; `overflow-wrap: anywhere`
  on `p`, `li` and `td`; `img, video, iframe { max-width: 100%; height: auto }`.
- **OnThisPage (`'use client'`):** the list is rendered on the server. An effect gets the headings
  by id; a passive `scroll` and `resize` listener with one `requestAnimationFrame` finds the last
  heading whose top is above `navBottom + 0.25 × the visible height`, or the last item when the
  page is at its end. A click on a link sets the mark at once. The spike settles the fold.
- **CookieBar:** a `<section aria-label>` with the text and the policy `TextLink`, and a `<form>`
  with two `<button type="submit" name="consent" value=…>` using `buttonProps({ variant:
  'secondary' })`. The function action goes straight to `action`; a string action also gets
  `method`. The site.css rules: `[data-slot='cookie-bar'] { position: sticky; bottom: 0 }`;
  `html:has([data-slot='cookie-bar'])` gets `scroll-padding-bottom` from the spike's numbers;
  `body:has([data-slot='cookie-bar']) :is([data-slot='action-bar'], [data-slot='action-bar-spacer'])
  { display: none }`.
- **TagFilter:** a `nav` with a `ul` of pill links (SegmentedControl's look in classes); the
  current one gets `aria-current="page"` and the filled look through `aria-[current=page]:` classes.
- **EventList:** `RuledList` rows on a grid `[4.5rem_1fr_auto]`. The tile is `aria-hidden`, and an
  `sr-only` `<time dateTime>` holds `rangeText`. The action is a `ButtonLink` (`secondary`, `sm`).
- **OpenRoles:** a section per team (heading, count from `Intl.PluralRules(locale).select(n)`,
  `{count}` template), then `RuledList` rows with a stretched title link and an `ArrowIcon`.

## Tricky parts
- The marking at the page's end: short last sections never reach the line, so at the bottom
  (`innerHeight + scrollY >= scrollHeight - 2`) the last item is marked.
- The bar's scroll room must cover the bar at its tallest per width; the spike measures it with
  the story's two-sentence text.
- `has-focus-visible:` on the card relies on the link matching `:focus-visible`; test by keyboard.
