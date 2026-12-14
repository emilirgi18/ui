# Wave 6: site-side variants, part 3 (blog and articles, legal and help, portfolio and cases, events and jobs) — design spec

**Date:** 2026-12-14 · **Status:** Approved by the owner 2026-12-14
**Feature slug:** `wave-6` · **Follows:** `2026-12-14-wave-5-design.md` · **Release:** 0.4.0, with
waves 4 and 5

## 1. Purpose

After waves 4 and 5 a small company can build its home, pricing, contact and team pages. The pages
it writes and keeps adding are still missing their pieces: a blog with its posts and articles, the
long pages for terms, privacy and help, the work it has done, and the events it runs and the jobs it
offers. Wave 6 adds them and closes the three-wave plan:
- **Blog and articles:** a list of posts as cards or rows, an article's header, and styles for an
  article's body text.
- **Legal and help pages:** an "On this page" list beside a long text, and a cookie notice bar.
- **Portfolio and cases:** project cards, a filter by tag, a case study's header with its figures.
- **Events and jobs:** a list of events with date tiles, open roles grouped by team.

Every default stays today's look and nothing is renamed: a site that upgrades and changes nothing
looks the same.

## 2. Decisions from brainstorming (2026-12-14)

"Owner" marks the owner's answers; "design" marks what the owner approved in the presented design;
"proposed" marks details for the owner to confirm in review.

| Question | Answer |
|---|---|
| What wave 6 holds | Blog and articles, legal and help pages, portfolio and cases, events and jobs, as wave 4's spec §6 set out (owner, 2026-12-14) |
| How an article's body is styled | One `Prose` box that styles the plain HTML inside it, so Markdown, MDX or a CMS's HTML needs no mapping; server-safe, CSS only, about 68 characters wide (owner) |
| What "On this page" does | Links to each heading that work without script; a small script marks the section being read; on phones and tablets the list folds into a native `<details>` above the text (owner) |
| What the cookie bar offers | Accept and Reject with the same look, and a link to the policy; the site keeps the choice and loads its scripts; the package stores nothing (owner) |
| How the project grid is filtered | Each tag is a link to a filtered page; the site filters on the server; the current tag is marked; no script (owner) |
| Which parts run script | Only `OnThisPage`; the nine others are server-safe (design) |
| The cookie bar's contract | A form, as `SignupForm` and `ContactForm`: `action` is a URL, a server function or a browser function, and receives `consent` = `accepted` or `rejected`; it works without script (design) |
| Where the cookie bar sits | Stuck to the bottom of the screen, last on the page; the page keeps scroll room so a focused control never hides under it; `ActionBar` waits while it shows (design) |
| Event dates | ISO dates formatted on the server in the venue's required `timeZone`, as `Hours`; the tile is hidden from screen readers, which read the full date (design) |
| Which events show | The ones the site passes; the package hides nothing by date (design) |
| Older and newer posts | The site's own `ButtonLink`s; the app set's `Pagination` stays out of `/site` (design) |
| Where "On this page" sits from 1024px | On the right, beside the text, so the article's words and the long page's words start on the same left edge (proposed) |
| A linked card's name | The title is the link and covers the whole card (a stretched link), so the card's name is its title alone; tags on a card are text, not links (proposed) |
| The section marked in "On this page" | The last heading above a line a quarter down the screen, under the header; at the bottom of the page, the last heading; a pressed link is marked at once (proposed) |
| An article without a cover photo | Its header is as tall as its words, so the text starts on the first screen: the one header in the site system that doesn't fill a screen (proposed) |
| A CMS's `figcaption` inside `Prose` | Small, muted text, so it doesn't read as body text; the package's own parts still add no captions (proposed) |
| Release path | Merged into `main` and pushed with the owner's word; then merging the Version PR (#7) publishes 0.4.0 with waves 4–6, with the owner's word again (owner, wave 4) |

## 3. Components

| # | Part | Built on | Server-safe |
|---|---|---|---|
| 1 | `PostList` | Photo, RuledList, TextLink | yes |
| 2 | `ArticleHeader` | Heading, Text, Photo (the cover pattern of `CentredHero`) | yes |
| 3 | `Prose` | site.css rules | yes |
| 4 | `OnThisPage` | native `<details>`, links | no (a script under 1 kB) |
| 5 | `CookieBar` | a native form, button styles, TextLink | yes |
| 6 | `ProjectGrid` | Photo | yes |
| 7 | `TagFilter` | links | yes |
| 8 | `CaseHeader` | Heading, Text, Photo, `FigureItem` | yes |
| 9 | `EventList` | RuledList, ButtonLink, `Intl.DateTimeFormat` | yes |
| 10 | `OpenRoles` | RuledList, `Intl.PluralRules` | yes |

Every new part lives in `site` and is exported from `@emilirgi/ui/site`.

### 3.1 PostList
```tsx
<PostList
  layout="grid"
  featured
  posts={[{ id: 'oak', title: 'Why we dry oak for two years', href: '/blog/oak', date: '2026-11-30',
    excerpt: 'A plank that dries too fast splits in your kitchen.', tag: 'Wood',
    photo: { src: '/blog/oak.jpg', alt: '', width: 1600, height: 1067 } }]}
/>
```
- `layout="grid"` (default): cards three across from 1024px, two from 640px, one below. A card is
  its photo (3:2), its tag, its title, an excerpt cut to two lines, and its date.
- `featured`: the first post takes the full width, its photo beside its words from 1024px.
- `layout="rows"`: ruled rows with the date on the left (the column `TimelineList` uses) and the
  title and excerpt on the right; no photo.
- `date` is an ISO date, shown as "30 November 2026" in `locale` (default `en-GB`), worked out in
  UTC so the server and the browser agree; `dateLabel` replaces the text and keeps `dateTime`.
- The title is the link and covers the card (or the row); `titleLevel` 3 (default) or 4.
- The photo zooms on hover inside its frame (the existing linked-card hover in motion.css).

### 3.2 ArticleHeader
```tsx
<ArticleHeader title="Why we dry oak for two years" lead="…" tag={{ label: 'Wood', href: '/blog/wood' }}
  author={{ name: 'Liis Kask', photo: { src: '/team/liis.jpg', alt: '', width: 400, height: 400 } }}
  date="2026-11-30" readingTime="6 min read" photo={{ src: '/blog/oak.jpg', alt: '…', width: 2400, height: 1350, priority: true }} />
```
- The hero of a post: `section.hero` with `data-hero="article"` and one `h1`.
- From 1024px the words span columns 1–8, the same left edge and width as the `Prose` under them.
- The byline: the author's round photo (40px), name (a link with `author.href`), the `<time>`
  date and the reading time, separated by a dot hidden from screen readers.
- The cover photo sits under the words at the wrap's width and starts on the first screen; the
  screen's bottom edge cuts it when it is taller than the room left, as in `CentredHero`.
- Without `photo` the header is as tall as its words and the text follows under it (§2).

### 3.3 Prose
```tsx
<Prose as="article">{/* the HTML from Markdown, MDX or a CMS */}</Prose>
```
- A box (`div` or `article`) with `data-slot="prose"` whose rules in site.css style the plain
  elements inside it: `h2`–`h4`, `p`, `a`, `strong`, `em`, `ul`, `ol`, `li`, `blockquote`, `code`,
  `pre`, `kbd`, `hr`, `img`, `figure`, `figcaption`, `table`.
- The rules use `:where()`, so a class the site puts on an element inside still wins.
- Reading width: at most 68 characters; text at body size with a taller line height.
- Headings leave room for the header when an anchor jumps to them
  (`scroll-margin-top` with `--nav` and `--announce`).
- Links look and focus like `TextLink`. Lists and quotes use muted markers and a brand rule.
- Code and `pre` sit on the second surface; `pre` and tables scroll sideways on a phone instead
  of widening the page; long words and URLs break.
- Images and figures take the full width of the text, with the box radius.
- The site gives its headings their `id`s (its Markdown tool's slug plugin); the package changes no
  HTML.

### 3.4 OnThisPage
```tsx
<OnThisPage items={[{ id: 'what-we-keep', label: 'What we keep' }, { id: 'cookies', label: 'Cookies', level: 3 }]} />
```
- A `nav` named by its visible label ("On this page", a prop) holding a list of links to
  `#id`; `level: 3` items are indented under the one before.
- From 1024px it is a column on the right (columns 10–12), sticky under the header (with
  `--nav` and `--announce`) and scrolling inside itself when the list is long.
- Below 1024px it sits above the text, folded in a native `<details>`; its `<summary>` is the
  label.
- The script marks the section being read with `aria-current="true"` and the brand ink with a
  2px rule beside it (the rule in §2 sets which section); a pressed link is marked at once.
- Without script the links still work and nothing is marked.
- The spike decides between one `<details>` shown open from 1024px and two renders, one hidden
  per width.

### 3.5 CookieBar
```tsx
<CookieBar action={saveConsent} policy={{ label: 'Cookie policy', href: '/cookies' }}>
  We use cookies to count visits. Nothing else.
</CookieBar>
```
- A region named "Cookies" (a prop) holding one or two sentences, the policy link, and a form
  with two buttons of the same look and size: Accept and Reject (props). They submit
  `consent=accepted` or `consent=rejected` to `action`: a URL, a server function or a browser
  function. With a URL it works without script.
- The site keeps the choice, loads its scripts and stops rendering the bar. The package stores
  nothing and sets no cookie.
- It sticks to the bottom of the screen and is placed last on the page, so the end of the page is
  never under it.
- While it shows, the page keeps that much scroll room at the bottom, so a control that takes focus
  scrolls above it (WCAG 2.4.11). The spike measures its height at the four sizes for that value.
- `ActionBar` waits while the bar is on the page (CSS `:has`).
- No dialog, no focus trap, no focus moved to it on load.

### 3.6 ProjectGrid
```tsx
<ProjectGrid featured projects={[{ id: 'saar', title: 'A shop for a bakery in Tartu', client: 'Saar Bakery',
  href: '/work/saar', tags: ['Branding', 'Web'], photo: { src: '/work/saar.jpg', alt: '', width: 1600, height: 1200 } }]} />
```
- Cards two across from 768px, one below: the photo (4:3), the client, the title and the tags as
  text (`Branding · Web`).
- `featured`: the first project spans both columns with a 16:9 photo.
- `empty` shows when the list is empty (a tag with no projects).
- The title is the link and covers the card; the photo zooms on hover.

### 3.7 TagFilter
```tsx
<TagFilter current="branding" all={{ label: 'All work', href: '/work' }}
  tags={[{ id: 'branding', label: 'Branding', href: '/work/branding' }, { id: 'web', label: 'Web', href: '/work/web' }]} />
```
- A `nav` named "Filter by tag" (a prop) with a row of links that wrap: "All" first, then the
  tags. Optional `count` after each label.
- The current one (`current` names a tag's `id`; none means "All") has `aria-current="page"` and
  is filled; the others are outlined. Each is 44px tall.
- No script and no state: the site serves each filtered page and passes `current`.

### 3.8 CaseHeader
```tsx
<CaseHeader client="Saar Bakery" title="A shop for a bakery in Tartu" lead="…"
  facts={[{ id: 'year', label: 'Year', value: '2026' }, { id: 'work', label: 'Services', value: 'Branding, web' }]}
  figures={[{ id: 'o', value: '3×', label: 'online orders' }]} photo={{ … , priority: true }} />
```
- The hero of a case study: `section.hero` with `data-hero="case"` and one `h1`, the client
  above it.
- From 1024px: the words on columns 1–7, the facts (a `dl`, up to four) on columns 9–12; the
  figures (up to three, each a value and a label, the `FigureItem` type) in a row under them.
- The cover photo starts on the first screen and is cut by its bottom edge, as in
  `ArticleHeader`.
- Below 1024px everything stacks: words, facts, figures, photo.

### 3.9 EventList
```tsx
<EventList timeZone="Europe/Tallinn" events={[{ id: 'w1', title: 'Make a board in a day', href: '/events/w1',
  start: '2027-03-12T10:00', end: '2027-03-12T16:00', place: 'Telliskivi, Tallinn', status: 'Four places left',
  action: { label: 'Book a place', href: '/events/w1#book' } }]} />
```
- Ruled rows: a date tile (month above, day below, in even-width figures), the title (a link
  with `href`), a line with the time and place, an optional status, and an optional action (a
  secondary `ButtonLink`, on the right from 768px).
- `start` and `end` are ISO dates or date-times. One with an offset or `Z` is shown in
  `timeZone`; one without is the venue's own time as written. `locale` defaults to `en-GB`.
- A span inside one month shows "12–14" on the tile. A span across months shows the first day on
  the tile and the whole range in the text.
- The tile is hidden from screen readers; a `<time>` with the full date or range (visually
  hidden) is read instead.
- `empty` shows when there are no events.

### 3.10 OpenRoles
```tsx
<OpenRoles teams={[{ id: 'shop', name: 'Workshop', roles: [{ id: 'j1', title: 'Woodworker',
  href: '/jobs/woodworker', place: 'Tartu', type: 'Full time' }] }]} />
```
- Each team: its name (a heading, `titleLevel` 3 by default) and a count ("1 open role",
  "3 open roles": `countLabel` with `one` and `other` templates, `Intl.PluralRules` in `locale`).
  The roles are ruled rows: the title as a link covering the row, the place and type, an arrow.
- From 1024px the team's name and count take columns 1–3 and its roles columns 4–12.
- A team without roles is left out; with none at all, `empty` shows ("No open roles right now").

## 4. Architecture changes
- **Home:** every new part in `site`; nothing new imports React Aria. `OnThisPage` is the only
  client part.
- **ADR-016** records the cookie bar's contract (a form, consent values, nothing stored, sticky
  last), `Prose` as one styled box with `:where()` rules, how `OnThisPage` marks the section
  being read, and the date rules for `EventList`.
- **site.css:** the `Prose` rules; the cookie bar's sticky position, the scroll room and
  `ActionBar` waiting; `OnThisPage`'s fold and sticky column.
- **Tokens and contrast:** no new tokens; the date tile, the current tag and the marked section use
  existing pairs.
- **Server-safe:** nine new server-safe parts; check-dist's lists grow with them and with
  `OnThisPage` as a client module.
- **Inline styles (CSP):** none planned; the server-render test checks every new part.
- **motion.css:** none new; linked cards use the existing photo zoom and lift.
- **Strings:** "On this page", "Cookies", "Accept", "Reject", "Filter by tag", "{count} open
  role", "{count} open roles" are props; dates and counts follow `locale`.
- **size-limit:** `/site` is 49.48 of 52 kB. The new parts are measured after each batch; a new line
  for `OnThisPage` and one for the wave 6 server-safe parts. If `/site` passes 52 kB, raising it
  is the owner's decision.

## 5. Quality gates
The v1 gates apply to every new part: keyboard tests, axe in light and dark, stories with every
variant in both themes and clean in the sweep, the server-render test. Plus:
- **Unchanged by default:** every existing story keeps its geometry at 390, 820 and 1440 against a
  build of `main` at `6117220`; every existing test passes unchanged.
- **PostList and ProjectGrid:** each card's link is named by its title alone; measured at 1440,
  1024, 820 and 390 with and without `featured`.
- **ArticleHeader and CaseHeader:** one `h1`; the cover starts on the first screen at the four
  sizes; the words line up with `Prose` below.
- **Prose:** a story with every element and the worst cases (a wide table, a long `pre`, a long
  URL, a large image): no sideways scroll at 390; `:where()` lets a site class win (test).
- **OnThisPage:** links work without script; the marked section follows the scroll and a press;
  the last item is marked at the page's end; folded below 1024px, sticky beside the text above it,
  with and without the announcement bar.
- **CookieBar:** a URL action posts `consent` without script; both buttons look the same;
  Tabbing through the page never leaves a focused control under the bar (Chromium, 390 and
  1440); `ActionBar` waits; no focus moves on load.
- **TagFilter:** `aria-current="page"` on the current link only; 44px links.
- **EventList:** dates right in a time zone far from UTC (Pacific/Auckland and America/Los_Angeles)
  for a date, a date-time with an offset and one without; the tile hidden, the full date read.
- **OpenRoles:** "1 open role" and "3 open roles"; empty teams left out; `empty` alone.
- **Focus rings** on every new control.
- **Release:** a minor changeset; merged into `main` and pushed only with the owner's word; 0.4.0
  published by merging the Version PR, only with the owner's word.

## 6. Not in wave 6
- **After that:** wave 2's list (DatePicker, DateRangePicker, Calendar, TimeField, FileUpload,
  TagInput, the React Hook Form adapter, Stepper, column resizing, ListView, Tree, DataTable).
- **Not planned:** numbered pagination for posts; cookie settings by category; filtering by tag
  inside the page; an event calendar or adding an event to a calendar; an application form for
  jobs; share buttons on articles; comments; the package storing consent or setting cookies;
  structured data (inline scripts); captions under photos in the package's own parts.

## 7. Risks

| Risk | Mitigation |
|---|---|
| The marked section jumps or misses short last sections | The rule in §2 and the page's end case; checked by scrolling in the spike |
| Two renders of the "On this page" list | The spike tries one `<details>` shown open from 1024px first; with two, only one is ever displayed, so screen readers find one |
| The cookie bar hides a focused control | The page's scroll room sized from the measured bar; checked by Tab at 390 and 1440 |
| The cookie bar and `ActionBar` both at the bottom | `ActionBar` waits while the bar shows |
| A CMS's HTML breaks the layout (wide tables, long code, iframes) | Tables and `pre` scroll inside themselves, media never wider than the text, long words break; a worst-case story |
| A scrolling `pre` or table that a keyboard can't reach | Chromium focuses scrolling boxes; axe checks the story; the README tells sites to add `tabindex="0"` where their browsers need it |
| A date off by one day | The rules in §3.9, tested in time zones far from UTC on both sides |
| Existing sites change on upgrade | Every new behaviour is a new part; the geometry check against `main` |
| The `/site` budget (49.48 of 52 kB) with ten parts | Measured after each batch; raising it is the owner's decision |

## 8. Order of work (Planning sets it)
1. **Spike:** `OnThisPage`'s marking and its fold; the cookie bar's sticky place and scroll room.
2. **Blog and articles:** PostList, ArticleHeader, Prose.
3. **Legal and help:** OnThisPage, CookieBar.
4. **Portfolio and cases:** ProjectGrid, TagFilter, CaseHeader.
5. **Events and jobs:** EventList, OpenRoles.
6. **Release prep:** stories, README, size-limit, server render, the changeset; merged and pushed
   with the owner's word; then 0.4.0 published by merging the Version PR, with the owner's word.
