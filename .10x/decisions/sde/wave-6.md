# SDE: wave-6

**Date:** 2026-12-14 · **Branch:** `wave-6` · **Spec:** `specs/2026-12-14-wave-6-design.md` · **ADR:** ADR-016

## W0: spikes (T0.1, T0.2)

Checked in Chromium on the dev Storybook, story "Site/Legal and help / Privacy page" (a privacy
page: eight sections, two of them h3, `OnThisPage` on columns 10–12, an `ActionBar`, `CookieBar`
last). The Browser pane was shown for the timing checks: hidden, it runs at 2 frames a second and
the timings are wrong (recorded below).

- **Marking: a scroll listener, not an observer.** One passive `scroll` and one `resize` listener
  schedule one `requestAnimationFrame`; it marks the last heading whose top is above the reading
  line (`--nav` + `--announce`, then a quarter of what is left of the screen). An
  IntersectionObserver tells when a heading crosses a band, not which heading is the last above a
  line, and loses the answer on a jump past several headings; a read of eight rects a frame costs
  nothing. Above the first heading nothing is marked.
- **The page's end:** when the page cannot scroll further, the last item is marked (the last
  heading of a short last section never reaches the line). Checked: scrolled to the end at 1440,
  "Changes to this page" marked.
- **A press:** the pressed link is marked at once and held until the jump has landed (the page
  still for 150 ms) and the reader then scrolls 24px or more from there. First rule tried (hold
  while the pressed heading is on screen) held too long: pressed near the end, it stayed marked
  back at the top. Checked at 62 frames a second with `scroll-behavior: smooth` on the page: held
  through a 670px smooth jump, kept after a 12px nudge, let go after 260px (then "What we keep",
  the heading above the line). Instant jumps and a press at the page's end hold the same way.
- **The fold: two renders.** Below 1024px a native `<details>` (closed; its summary 48px tall, the
  "▾" turning when open) holding a `nav` named "On this page"; from 1024px a second `nav`, named by
  its visible "On this page" label, sticky under the header and scrolling inside itself when taller
  than the screen. One `<details>` shown open from 1024px was the other choice: CSS cannot open a
  `<details>`, and a summary that does nothing on a desktop is a dead control. The hidden render
  is `display: none`, so out of the accessibility tree and the tab order; checked at 390: closed,
  no link visible (`checkVisibility`), opened, all eight; at 1440 the fold is hidden.
- **CookieBar heights (two sentences of text and a policy link):** 149px at 320 and 390 (text
  over the buttons, the buttons sharing the row), 129px at 640, 77px from 768 (one row) at 768,
  820, 1024 and 1440. No sideways scroll at any width.
- **The scroll room:** `:root:has([data-slot='cookie-bar'])` gets `scroll-padding-bottom:
  var(--cookie-room)`, 10rem (160px) below 768px and 6rem (96px) from 768, each above the bar's
  height. Tab from the top through 18 stops at 390 and 26 at 1440, with a test link at the end of
  every paragraph: no focused control ever ended under the bar (lowest bottom 641 of a bar top 695
  at 390, 731 of 823 at 1440); the bar's own controls are reached last.
- **ActionBar waits:** `:root:has([data-slot='cookie-bar']) :is([data-slot='action-bar'],
  [data-slot='action-bar-spacer']) { display: none }`, outside the layers as the price rule (a
  display utility on the bar would beat it inside them). Checked at 390: both hidden while the bar
  shows.
- **Deviation, a new custom property:** `--cookie-room` in site.css's `:root` (ADR-016 named only
  the scroll padding). A site whose bar holds longer text raises it; the README says so.

## W1: blog and articles (T1.1–T1.4)
- **`dates.ts` (not exported):** `readMoment` turns every value into the venue's wall-clock time held
  in a UTC Date (an instant read in `timeZone` through `formatToParts`; a value without an offset
  taken as written; `2027-02-30` and other non-dates give null), and every format runs in UTC, so
  the machine's zone never moves a day. `longDate` for posts; `eventDates` (for W4) gives the
  tile's month and day ("12–14" inside one month), the full text for screen readers and the
  visible line, using `Intl.DateTimeFormat#formatRange` so each locale writes its own ranges.
  10 tests, in Auckland and Los Angeles and with the machine at UTC+14 and UTC−11.
- **`PostList`:** the grid is the 12-column Grid as a `ul` (`{base:12, sm:6, lg:4}`), cards
  unboxed: the photo 3:2 with the box radius, the tag as text, the title (card size; the featured
  one at h3, h2 from 1024px), the excerpt cut to two lines (three when featured), the `<time>`.
  Featured: the first card spans 12 and becomes a 12-column grid from 1024px, photo on 7, words on
  5. Rows: `RuledList` rows on `[7rem_1fr]` from 640px (TimelineList's column); on phones the date
  sits above the title, since "30 November 2026" does not fit 4.5rem. The rows' title keeps the
  quiet underline (no photo to zoom); the cards' does not.
- **The stretched link:** the title's `<a>` has `after:absolute after:inset-0` and `outline-none`;
  the card or row is `relative` and draws the ring with `has-focus-visible:` (offset 4px on cards).
  Checked in Chromium after a real Tab: a 2px ring round the card, none on the link. Hovering the
  excerpt hovers the link (its `::after`), and the photo zooms to 1.03.
- **Deviation, motion.css:** the linked-photo zoom's selector list gains
  `:is([data-slot='post'], [data-slot='project']):has(a:hover) [data-slot='photo'] > img` (the
  spec said "motion.css: none new"; this extends the existing rule, per ADR-004).
- **`ArticleHeader`:** `data-slot="article-header"` with `data-hero="article"` (the staff
  engineer's slot names; it keeps its own slot as NotFound does, so the hero's rise-in does not
  apply). Words on columns 1–8 (`calc` of the gutter, as CentredHero's ten), the tag as a TextLink,
  the h1 at `text-h1`, the byline (a 40px round photo, the author, `<time>`, the reading time;
  `·` hidden from screen readers).
- **The cover, changed from CentredHero's:** the spec's "cut by the screen's bottom edge" alone left
  an empty band at 820×1180, where the cover is shorter than the room (cover 457–988 of 1180). The
  cover is now `flex-auto` with `min-h-0`: its own height at least, growing to fill the first
  screen and shrinking to the room when there is less, cropped from the top (`position` 50% 0%,
  the site's own `position` wins). Measured: 1440×900 577–900, 1024×768 532–768, 820×1180
  457–1180, 390×844 472–820; on a 390×600 phone the header grows to 741 and the cover keeps its
  245px. A 1440×700 screen leaves a 123px band of cover.
- **Without a cover:** no `.section.hero` classes, `data-cover="none"`, the header's padding only
  (`--nav` + `--announce` + `--hgap` above, `--hpadb` below): 422px tall at 1440.
- **`Prose`:** a `div` or `article` with `data-slot="prose"`, nothing else; the rules are in
  site.css's components layer, every selector inside `:where()` (a test reads site.css and checks
  that nothing outside `:where()` carries weight). 68ch wide, line height 1.75, h2 at `text-h3`,
  h3 at `text-lead` medium, h4 at body semibold.
- **Deviation, no `text-h4`:** the plan named `text-h4`, which the tokens do not have; h3 takes the
  card heading's look (`text-lead`, medium), the size `Heading size="card"` uses.
- **Long words:** `overflow-wrap: break-word` on the box, not `anywhere`: `anywhere` also shrinks a
  table's columns to one letter (it changes min-content); `break-word` breaks a long URL in a
  paragraph and lets a table keep its columns and scroll.
- **Checked in Chromium:** no sideways scroll for every Blog story at 1440, 1024, 820 and 390; the
  header's words start on the text's left edge at every size (80, 80, 48, 24); at 1440 the 8
  columns are 835px and the Prose's 68ch measure 622px, so the lines are shorter than the column.
  The worst-case story: the code block scrolls inside itself at every size, the 9-column table
  from 390, and the muted paragraph shows a site class winning.

## W2: legal and help (T2.1, T2.2)
- **`OnThisPage` and `CookieBar`** as the spike left them, exported from `/site`. 8 tests: the two
  navs (the fold's named by `aria-label`, the column's by its visible label), level 3 indented,
  `label`; the marking under fake frames and timers (nothing above the first heading, the line,
  the page's end, a press held through a moving jump, kept after a 12px move once landed, let go
  after a long one); the bar's region, its policy link, its two submit buttons with one class
  string, a URL action posting without script, a function action receiving `consent`, `method`,
  its own labels, and focus left on the page.
- **The stories** use `Prose` for the text (the spike's headings had a `text-h4` the tokens lack).
  "With announcement" checks the column under an AnnouncementBar: it sticks at 136px (the bar's 40,
  the header's 72 and 24) and its label reads "Contents".
- **Fix, Prose's heading offset:** jumps landed at 176px under an announcement bar: the bar's height
  came from both the root's `scroll-padding-top` (ADR-014) and the heading's `scroll-margin-top`.
  The margin is now `--nav` + 1.5rem, and the jumps land 24px under the header: 96px without the bar,
  136px with it. FAQ (wave 5) counts the bar twice the same way (40px more room under the
  header, nothing hidden); it is left as it is, so existing pages do not move.
- **A page shorter than the screen:** the sticky bar sits under the page's last content, not at the
  screen's bottom. Every page in the site system starts with a full-screen hero, so it does not
  arise there; the README says so.
- **Size:** `/site` 51.48 of 52 kB after W2 (OnThisPage and CookieBar together 0.91 kB).

## W3: portfolio and cases (T3.1–T3.3)
- **`ProjectGrid`:** the Grid as a `ul`, cards `{base:12, md:6}`, unboxed as PostList's: the photo
  4:3 (16:9 and full width when featured), the client, the title (a stretched link), the tags as
  text joined by " · ". `empty` renders a bordered line in place of the grid; without it, nothing.
- **`TagFilter`:** a `nav` (`label`, "Filter by tag") with pill links 44px tall (`min-h-11`), "All"
  first and marked when `current` is unset. The current one is ink on the ground, as a chosen
  ToggleButton; its count keeps the ground's colour. The rest are outlined in `line-strong`.
- **Bug fixed:** a tag with a count read as "Branding4" (only the flex gap spaced them); a `{' '}`
  before the count, as SideNav's badge and wave 5's billing switch. Found by the test.
- **`CaseHeader`:** `data-slot="case-header"`, `data-hero="case"`; the client, the h1 and the lead
  on 7 columns, the facts (`case-facts`, a `dl`, two by two, at most four) on 4 from column 9, the
  figures (`case-figures`, a `dl` of FigureItem, at most three, `text-h2`) in a row under them, then
  the cover. Without a cover, as ArticleHeader: as tall as its contents.
- **`HeroCover` (internal):** the cover ArticleHeader and CaseHeader share, moved out of
  ArticleHeader unchanged.
- **Checked in Chromium (Portfolio and cases stories at 1440, 1024, 820 and 390):** no sideways
  scroll, one h1, cards two across from 768, every pill 44px, the cover starts on the first screen
  (542 of 900 at 1440, 594 of 768 at 1024, 672 of 1180 at 820, 801 of 844 at 390, where the
  header stacks), the words on the text's left edge.
- **Size, the owner's decision:** with W3 `/site` measured 52.09 kB, 86 B over its 52 kB limit,
  and 52.87 kB with W4 drafted (W1 +1.09, W2 +0.91, W3 +0.61, W4 +0.78 kB). OnThisPage alone is
  9.54 kB, most of it the shared class helper; the nine other parts are server-safe (23.60 kB
  together). Asked with three choices (55 kB; 53 kB; keep 52 kB and move wave 6 to a new entry
  point); the owner chose **"Raise to 55 kB"**. `.size-limit.json` updated.

## W4: events and jobs (T4.1, T4.2)
- **`EventList`:** `RuledList` rows (`loose`) on `[4.5rem_1fr]`, `[4.5rem_1fr_auto]` from 768px.
  The tile (`event-date`, `aria-hidden`) holds the short month and the day ("19–21" a size smaller
  when it is a span). Under the title (a link with `href`, the quiet underline) an `sr-only`
  `<time dateTime={start}>` holds the full date or range with times, and the visible line holds the
  time (or a range across months) hidden from screen readers, then the place, read; then the
  status; the action a secondary `ButtonLink` at `sm` (44px on touch screens), right from 768px,
  under the words on a phone. A start that is not a date shows as written, with no `<time>`.
  `timeZone` is required; `empty` as ProjectGrid's.
- **`OpenRoles`:** teams without roles are skipped; none at all shows `empty` ("No open roles
  right now."). Each team is a 12-column grid from 1024px: the name (a heading, `titleLevel`) and
  the count on 3 columns, the roles on 9. The count is `countLabel.one` or `.other` by
  `Intl.PluralRules(locale)`, `{count}` filled by `Intl.NumberFormat`. Each role is a ruled row with
  a stretched title link (the quiet underline that draws on hover), the place and type, an arrow.
- **Deviation, motion.css:** the arrow rule gains `[data-slot='role']:has(a:hover) >
  [data-slot='arrow']`, so a row's arrow slides 3px as a link's does (the arrow sits outside the
  link, which is named by the title alone). Checked: hovering "Finisher" moved its arrow 3px.
- **Checked in Chromium (Events and jobs stories at 1440, 1024, 820 and 390):** no sideways scroll;
  the tile hidden; the action beside the words from 768px and under them at 390; team and roles
  side by side from 1024px; role rows 59px (83 on a phone, where place and type wrap under the
  title). Dates: the evening written as 16:00 UTC shows 18:00–20:00 in Tallinn (UTC+2 in March).
- **Tests (9):** a row's parts and what is read; a moment in Auckland and Los Angeles (13th and
  12th); an offset value read as its moment and a wall-clock value as written; a span inside a
  month and one across months; a start that is not a date; empty; counts in English and Estonian
  ("1 vaba koht", "3 vaba kohta"); empty teams; no roles at all.

## W5: release prep (T5.1–T5.6)
- **Server render (`src/lib/server-render.test.tsx`, "wave 6 on the server", 4 tests):** every
  wave 6 part rendered with `renderToString` in Node, `javascript:alert(1)` fed to every URL prop
  (post, tag, author, project, event, booking, role, policy links, a link inside Prose, the cookie
  form's `action`); none comes out runnable. No inline style. In the first HTML: the current tag
  is the only `aria-current`, the evening written in UTC shows 18:00–20:00 in Tallinn, the consent
  form posts two choices with no script, OnThisPage marks nothing and starts folded, each header
  is its page's one h1.
- **Bug fixed (found by the server test):** the article and case covers wrote `style="--pos:50% 0%"`
  (HeroCover passed `position` to Photo), an inline style a strict CSP blocks, which would have
  centred the crop. HeroCover now sets `[--pos:50%_0%]` on its wrapper, which the photo inherits;
  a site's own `photo.position` still wins. Checked in Chromium: `object-position: 50% 0%` on
  both covers, no `style` attribute.
- **README:** "Posts, work, events and the small print": what each part is, an article page's
  markup, ids on headings for OnThisPage, **sanitise HTML passed to Prose**, `tabindex="0"` on
  wide tables and code blocks, CookieBar placed last (on a page shorter than the screen it sits
  under the last section), `--cookie-room` and when to raise it, ActionBar waiting.
- **size-limit:** two lines: `OnThisPage` (9.54 kB, limit 11) and the nine server-safe parts
  (23.60 kB, limit 26).
- **Changeset:** `.changeset/wave-6-site-variants.md`, minor.
- **Ring sweep (real Tab presses in the top page, 1440):** Article 15 stops, Index 16, Filtered by
  tag 14, Case study 10, Events 13, Jobs 11, Privacy page 27, 106 in all: every stop focus-visible
  with a 2px ring, on the control itself or on its card (posts and projects three levels up, role
  rows two); no focused control under the cookie bar.
- **Bug fixed (found by the axe sweep in `check:full`, 12 violations in 6 stories × 2 themes):**
  - *heading-order* on the blog index, work, events and jobs stories: the titles were h3 right
    under the page's h1. The four list parts allowed only `titleLevel` 3 or 4, for a list under a
    section's h2, but an index page puts them under the h1. **Deviation:** `titleLevel` on
    PostList, ProjectGrid, EventList and OpenRoles now takes `2 | 3 | 4` (the look comes from
    `size`, so level 2 changes nothing visible); the stories pass 2; a test renders all four at
    level 2 under an h1 with axe; one README line says when.
  - *scrollable-region-focusable* on the Prose worst-cases story's long `<pre>`: the story now
    gives the `pre` and the wide table `tabIndex={0}`, as the README tells sites to.
- **`check:full`:** green. 320 tests; check-dist 48 client and 82 server-safe modules; publint and
  attw; sizes: `/site` 52.87 of 55, OnThisPage 9.54 of 11, wave 6 server-safe parts 23.6 of 26;
  axe 141 stories × light and dark, 0 violations. `npm audit --omit=dev`: 0; no dependency added.
- **Geometry against `main@6117220`:** both Storybook builds served from one origin; the 124
  shared stories × 390, 820 and 1440 (372 pairs), animations off, every `data-slot` element and the
  main tags measured: identical. Wave 6's CSS reaches nothing that existed.
