# SDE: wave-10

**Branch:** `wave-10` (from `main` at `eb416b3`) · **Spec:** `specs/2026-12-21-wave-10-design.md` ·
**ADR:** ADR-021

## W0 Spike (2026-12-21)
- **T0.1 `data-theme="system"`: works, built.**
  - `tokens.css`: the `dark` custom variant gains a `prefers-color-scheme: dark` branch for
    `[data-theme='system']`, and the dark token block has a twin under the same media query.
  - `base.css`: `color-scheme: dark` for it. `site.css`: the dark footer's twin.
  - `test/theme-system.test.mjs` keeps every twin equal to its `.dark` original, so the tokens
    are written twice and checked, with no build step.
  - The contrast tool already reads a `prefers-color-scheme: dark` block as dark, so a brand's
    "system" block is checked too.
  - Compiled CSS: the library uses the `dark:` variant in only 4 rules; each has its twin.
  - Sweep of all 188 stories in Chromium, computed colours of every element (11 properties),
    elements matched by identity:
    - "system" on a dark device equals `data-theme="dark"`;
    - "system" on a light device equals light;
    - no theme on a dark device stays light;
    - dark differs from light (the harness works). 0 differences.
  - `npm run check` green: 654 tests.
- **T0.2 the search dialog:** the size question is settled by measurement (strategy). Modal and
  Dialog add 0 kB to `/site`, and SearchField with Pagination, LinkCard and Badge 1.9 kB. The
  keyboard model (arrows, typing back into the field, newest answer wins) is built and tested in
  T3.3; no prototype was needed to decide.
- **T0.3 a `<details>` language menu in SiteHeader's `end`:** checked in Chromium with the
  hydration harness and Storybook's CSS. The menu has a 44px icon summary, with its words only from
  640px.
  - Alone, the language menu fits at 320 and 390 with 200% text; so does the cart link alone.
  - **Both together push the menu button past the edge at 320 and 390 with 200% text** (it ends at
    424px), the project's 390px bar.
  - The open panel, right-aligned to its summary, starts 17px off the left at 200%.
  - **Decision for T4.2:**
    - SiteHeader gains `menuEnd` (default none): content at the end of its phone menu.
    - The README's recipe puts LanguageSwitch `list` there, and the `menu` LanguageSwitch in `end`
      from 768px (`className="max-md:hidden"`).
    - On phones the open panel is placed within the screen (`fixed`, 1rem from each side).
    - ADR-021's update records it.

## W1 Server-safe (2026-12-21)
- **Built:**
  - `Callout`: tones note, tip, warning, danger; titles by tone.
  - Prose's `.markdown-alert` styles: note, tip, important (the action colour), warning, caution.
  - `PostPager`.
  - `Changelog`: ids `v{version}`, else the date with `-2` for a repeat; kinds grouped in a fixed
    order under a heading one level down.
  - `StatusBoard`: summary from the worst status (down, slow, maintenance, up); groups; open
    incidents, then past ones; `pastHref`.
  - `HelpHome`.
  - `share-links.ts`.
  - `structured-data.ts`: `jsonLd` plus seven helpers, and `openingHoursData`, which groups days
    with the same times.
  - All exported from `/site`; all server-safe (check-dist: 110 server-safe modules, +7).
- **Deviations from the plan:**
  - **Callout is `<aside role="note">`**, not a bare `aside`. A bare one is a complementary
    landmark, and a page with several would trip axe's `landmark-unique`; a note is what it is.
  - **No `iso-dates.ts`.** `dates.ts` already reads ISO values in a zone (`readMoment`); it gains
    `dateTimeText(iso, locale, timeZone)`, "12 March 2027 at 16:10".
  - **HelpHome's cards** use PostList's stretched link (a plain `<a>` in the heading), not
    LinkCard, which is a client part. HelpHome gains `titleLevel` (1 or 2) for a help home under
    the page's own h1.
- **Checks:**
  - `npm run check` green: 684 tests (+30: site-docs, site-help, site-updates, share-links,
    structured-data, dates, the server-render "wave 10" block).
  - `/site` 100.94 kB: its line raised from 100 to 101 kB, under the owner's wave 10 decision
    ("In /site, raise its line"). The app set is unchanged at 233.87 kB.
  - `npm run a11y`: 197 stories × 2 themes, 0 violations. One finding was in a story (two pagers
    with one name on one page), fixed by naming each.
  - Geometry: 564 views identical to wave 9's QA baseline at 100% and at 200% text.
  - The 9 new stories:
    - Chromium at 320, 390 and 1440, 390 and 1440 at 200%: 45 views clean;
    - Firefox: 27 views clean;
    - the only console error is Storybook's favicon 404;
    - screenshots read at 1440, in dark and at 320 with 200% text.

## W2 Docs (2026-12-21)
- **Built:**
  - `DocsLayout`, server-safe:
    - navigation groups with a visible title; each list is named by its title (ids prefixed per
      copy, so the phone and column copies never share one);
    - pages one level deeper fold in a `<details>`. Its toggle sits beside the parent's link
      (named "Pages in {parent}"), so the parent stays a link. The fold is open when the current
      page is the parent or one of its pages;
    - `aria-current="page"` on the current page;
    - layout: one column on phones with a "Docs menu" fold that names the current page; from 768px
      a sticky 16rem column, with the aside above the page; from 1024px three columns, the aside
      14rem.
  - `CodeBlock`, client:
    - `code` or `html`, `language` (`data-language`), `title` (names the figure through
      `aria-labelledby`) and `wrap`;
    - the `pre` becomes a focusable named region only while it overflows (a ResizeObserver);
    - Copy appears once hydrated, in a place held by an invisible copy of the button; "Copied"
      shows for two seconds and goes to a status region; a refused clipboard says "Could not
      copy".
  - `lib/copy.ts` (`copyText`), shared with Share in W4.
  - `site.css`: Shiki's `--shiki-dark` colours win on a dark page, with the "system" twin, which
    `test/theme-system.test.mjs` checks.
- **Deviations from the plan:**
  - **DocsLayout's phone fold doesn't close on Escape or an outside press** (ADR-021 #7 says so for
    both menus). It is in the page's flow, pushing the page down, like OnThisPage's fold, so
    closing it from outside would be surprising. Choosing a link leaves the page anyway, and
    DocsLayout stays server-safe. The close behaviour stays with LanguageSwitch's overlay menu
    (W4).
  - **CodeBlock's title is a `span`, not a `figcaption`.** It sits in the header beside the button,
    and HTML allows a figcaption only as a figure's first or last child.
- **Checks:**
  - `npm run check` green: 696 tests (+12). check-dist: 87 client modules (+1), 112 server-safe
    (+2).
  - `/site` 102.13 kB (+1.19): its line raised from 101 to 103 kB under the owner's wave 10
    decision. The app set is unchanged at 233.87 kB.
  - `npm run a11y`: 199 stories × 2 themes, 0 violations.
  - Geometry: 564 views identical to the wave 9 baseline at 100% and at 200% text.
  - The two new stories:
    - Chromium: 10 views clean;
    - Firefox: 6 views clean;
    - favicon 404 only.
  - Chromium, a real clipboard:
    - Copy copies the plain code and the highlighted block's text, says "Copied", and is back
      after 2 s;
    - only overflowing blocks are regions with a tab stop, and arrow keys scroll them (80px for
      two presses).
  - Screenshots read at 1440, in dark (Shiki's dark colours) and at 320 with 200% text.

## W3 Search (2026-12-22)
- **Built:**
  - `search-marks.ts`, server-safe: `markRuns(text, query)` folds each character (NFD, marks
    stripped, lower case), maps the matches back to the original text and merges overlaps, so
    "creme" marks "Crème". It returns runs for React, never HTML. One-letter words mark only when
    they are the whole query.
  - `SearchResults`, server-safe: a status line with the count ("23 results for “glaze”",
    plural forms and the number in `locale`) or "No results for …" with the app's `empty` node; an
    `ol` of hits, each with its path, a linked title (h2, or h3 with `titleLevel`) and an excerpt,
    the query's words in `<mark>`; a `pagination` slot. Hrefs go through `safeHref`.
  - `search-dialog.tsx`, internal:
    - `SearchDialog` on RAC's ModalOverlay, Modal and Dialog: full screen under 640px, a 40rem panel
      12vh from the top above;
    - asks `onSearch` after a 150 ms pause, one AbortController per query: a newer query or closing
      aborts the last, and its answer is dropped. "Searching…" after 400 ms; "Search isn’t working
      right now" on a rejection; "No results for …"; the last item "See all results for …" links to
      the search page (`searchUrl` keeps the action's query string and hash);
    - keys: Down from the field to the first result, Up and Down between results, Up from the first
      back to the field, a typed letter or Backspace back to the field (the key types there),
      Escape closes, Enter in the field opens the search page. A plain click on a result closes; a
      click for a new tab leaves it open;
    - the field row wraps: the field keeps 12rem, so with large text on a phone Close moves under it.
  - `useSearchShortcut`: one document listener, a stack of openers (the one mounted last opens), so
    SiteSearch and SearchTrigger on one page open one dialog. Ctrl+K, ⌘K (with the `event.code`
    fallback for other layouts) and `/` outside a field; nothing while focus is in a dialog.
  - `SiteSearch`, client: a GET `form role="search"` with SearchField `name="q"`, working before the
    script. With `onSearch` the shortcuts open the dialog holding the box's text.
  - `SearchTrigger`, client: a link to the search page before the script runs and without
    `onSearch`; then a button with `aria-keyshortcuts` and the keys shown from 640px (⌘K on Apple,
    Ctrl K elsewhere). `compact`: `true` for the icon alone, `'phone'` for the icon alone under 640px.
  - Exported: SiteSearch, SearchTrigger, SearchResults and their types. SearchDialog, `markRuns` and
    `searchUrl` stay internal.
- **Deviations from the plan:**
  - **SearchTrigger is a native `<button>`**, not RAC's Button, which drops `aria-keyshortcuts`. The
    shared `focusRing` classes still apply (the `focus-ring` variant's `:focus-visible` branch).
  - **`compact: 'phone'` added** for a header that is narrow only on phones; the Help stories use it.
- **Checks:**
  - `npm run check` green: 719 tests (+23); the search tests repeated five times, all passing.
    check-dist: 89 client modules (+2), 114 server-safe (+2).
  - `/site` 105.67 kB (+3.54: SearchField, the dialog, the marks): its line raised from 103 to 106 kB
    under the owner's wave 10 decision. The app set is unchanged at 233.87 kB.
  - `npm run a11y`: 202 stories × 2 themes, 0 violations. The open dialog with its results loaded:
    axe clean in light and dark at 1440, 390 and 320.
  - Geometry against the wave 9 baseline, 564 views at 100% and at 200% text: identical except
    `site-places--branches`, whose "Open now" line follows the clock (not this batch).
  - The three new stories: Chromium 15 views clean, Firefox 9 views clean, the favicon 404 only.
  - Keys driven in Chromium and Firefox: `/` and Ctrl+K open with the box's text; Down, a typed
    letter back into the field, Up back to the field, Escape.
  - Found and fixed in the screenshots: at 320px with 200% text the field had about 10px for text
    beside Close; with the wrapping row it has 110px.

