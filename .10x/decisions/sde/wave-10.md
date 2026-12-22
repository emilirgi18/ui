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

## W4 Settings and sharing (2026-12-22)
- **Built:**
  - `theme.ts`, server-safe: `Theme`, `applyTheme(theme, el?)` (exported), `isTheme`, `THEMES`.
  - `ThemeSwitch`, client:
    - System, Light and Dark as three buttons in a group named "Theme", the current one
      `aria-pressed`; `compact` keeps the words for screen readers only;
    - a choice shows at once (`data-theme` on `<html>`, or on the `target` selector), then goes to
      `onChange`, `action` or both. With `action` the group sits in a form and the buttons are
      submit buttons named `theme`, so a URL action works before the script;
    - `value` is applied whenever it changes. With neither `value` nor `defaultValue` the switch
      starts from the page's own `data-theme` (from the app's cookie).
  - `LanguageSwitch`, client:
    - `menu`: a native `<details>`; Escape closes it (focus back on its button, the key kept from
      a header's sheet) and so does a press outside. Phones: the panel spans the screen 1rem from
      each side; from 640px it sits under the button on the right;
    - `list`: the links in a row;
    - each link has `hrefLang` and `lang`; the current one `aria-current="page"`.
  - `SiteHeader` `menuEnd`: drawn at the end of the menu under 1024px, never in the bar.
  - `CookieSettings`, server-safe: each kind with its words; required kinds say "Always on"; the
    others are switches posting `cookies`; three submit buttons post `intent` (`save`, `accept`,
    `reject`); the app's answer in a status (an alert when `tone="danger"`).
  - `CookieBar` `settings`: a link after the buttons. Without it the markup is unchanged.
  - `Share`, client: the app's links (`shareLinks()` or its own) work before the script; then
    Copy link (announced, "Link copied" for two seconds) and Share… where the browser has a share
    sheet (a closed sheet says nothing).
  - `Helpful`, client: Yes and No post `helpful` with `page`. With `answered` a thanks, announced;
    with `comment` a field posting `comment` with `helpful` again.
  - `TagFilter` `onChange` and `resultsLabel`, now client: a plain click filters in place.
  - Icons: sun, moon, screen, globe, link, share.
- **Deviations from the plan:**
  - **CookieSettings' switches are native `role="switch"` checkboxes with our Switch's look**, not
    React Aria's Switch. The look follows `checked` in CSS, so a switch turned before the script
    shows turned and stays turned. Nothing has to cross hydration, and the part stays server-safe.
  - **ThemeSwitch uses no `matchMedia`:** "System" follows the device in CSS (ADR-021 #5, W0).
    `target` is a selector, so a server component can pass it.
  - **LanguageSwitch's `list` is a named list, not a `nav` landmark.** A header's menu and a
    footer's list can be on one page without two landmarks of the same name.
  - **Share's links look like the small secondary buttons beside them**, not pills: one shape in
    one row. Web links open a new tab; each link is named "Share on {name}" ("Share by email").
  - **Helpful moves focus after the answer** to the comment field, or to the thanks: the button
    that had focus is gone.
  - **TagFilter keeps its tag in `history.state.tagFilter`, merged with the app's state.** The
    page's own entry gets its tag with `replaceState`, so Back to it filters again. `onChange`
    gets `undefined` for All, as `current` does.
- **Checks:**
  - `npm run check` green: 745 tests (+26). check-dist: 94 client modules (+5), 115 server-safe
    (+1: CookieSettings and theme.ts in, TagFilter out).
  - `/site` 108.22 kB (+2.55): its line raised from 106 to 109 kB under the owner's wave 10
    decision. The app set is unchanged at 233.87 kB.
  - `npm run a11y`: 210 stories × 2 themes, 0 violations. It found one on the way: the ThemeSwitch
    with words scrolled sideways at 390px with 200% text. Its buttons now wrap, with a radius that
    is a pill on one line.
  - Geometry against the wave 9 baseline, 564 views at 100% and 200% text: identical apart from
    two lines that follow the clock (`location-status` on Places, `hours-status` on the contact
    page). No story scrolls sideways.
  - The eight new stories: Chromium 40 views clean, Firefox 24 views clean, the favicon 404 only.
  - Driven in Chromium:
    - the header from 320 to 1440 at 100% and 200% text: nothing past the edge, the language
      panel within the screen;
    - the phone menu holds the language list;
    - the theme buttons switch the page;
    - a cookie switch's look follows a click and Space;
    - TagFilter filters in place, and Back and Forward restore the tag.
  - Driven in Firefox: the language menu's Escape and outside press.
  - Screenshots reviewed. Two fixes: Share's mixed shapes, and the story's title inside Prose.
- **For W5:** the size line "wave 6 blocks (server-safe)" includes TagFilter, which is now a client
  part (23.98 of 26 kB): rename or split it with the other size lines.


## W5 Release prep (2026-12-22)
- **Built:**
  - README:
    - "Docs, help and updates": the parts, Shiki's two themes, search (the GET form, `onSearch`
      and its `AbortSignal`, the search page), and structured data with the app's own script tag;
    - "Theme, languages and cookies": the parts, `TagFilter`'s `onChange`, the header recipe
      (`menu` in `end`, `list` in `menuEnd`) and the fixed field names of every new form, with
      what the server checks;
    - "Dark mode": `data-theme="system"`, the theme kept in a cookie and rendered on `<html>`
      (no flash), and what a `localStorage` choice costs;
    - "Your brand": the dark block for `[data-theme='dark']` and the `system` media block (the
      contrast tool reads both; a bad `system` block fails it);
    - CSP: Shiki's `style` attributes and the `ld+json` tag; search hits, status updates and
      change notes render as text.
  - Size lines (owner's wave 10 decision): the search dialog 40 kB (37.25 built), Helpful 27
    (24.28), CodeBlock 24 (21.13), Share 24 (21.31), ThemeSwitch 12 (9.54), LanguageSwitch 12
    (9.62), CookieSettings 12 (9.8), the server-safe docs and updates parts 17 (14.43). "wave 6
    blocks (server-safe)" is now "wave 6 blocks (TagFilter runs in the browser)".
  - The minor changeset `wave-10-docs-help-and-updates.md`; ADR-021's built update.
  - **Fix from the gate probe:** CookieBar's `settings` link was 22px tall on a touch screen. It is
    now a 36px box, 44px under a coarse pointer, with the underline on its words, as the footer's
    links are. A test checks the class.
- **Gates (spec §5):**
  - Before the script, Chromium with JavaScript off and Firefox on script-free server HTML:
    Helpful posts `page`, `helpful` and the app's `formFields`, then `comment`; CookieSettings
    posts each ticked `cookies` and `intent` (a switch turned before the script shows turned);
    ThemeSwitch posts `theme`; SiteSearch goes to `?q=` with the accent kept; CookieBar posts
    `consent` and its settings link goes; LanguageSwitch's menu and the docs menu open
    (`<details>`), the menu's panel within a 390px screen; TagFilter's and the list's links go;
    Share shows its links and no buttons.
  - ThemeSwitch "System" follows the device both ways without a reload; Light holds on a dark
    device.
  - Touch screen (390px, coarse pointer), every control outside running text in the 22 stories:
    44px or more, apart from SearchField's Clear (36px inside the field, since wave 1: not
    changed here, noted for QA) and the CookieBar link (fixed).
  - Focus: the Tab key reaches every stop in the 22 stories with a ring; HelpHome's topic links
    draw theirs on the card (checked on the card).
  - TagFilter in place: a Ctrl click opens the tag's page in a new tab and leaves this page as it
    was.
- **Checks:**
  - `npm run check:full` green twice (before and after the CookieBar fix): 745 tests; check-dist
    94 client modules, 115 server-safe; every size line within its limit, `/site` 108.22 kB (line
    109); `npm run a11y` 210 stories × 2 themes, 0 violations.
  - Geometry against the wave 9 baseline, 564 views at 100% and at 200% text: identical apart from
    the two lines that follow the clock (`location-status` on Places, `hours-status` on the contact
    page).
  - The 22 wave 10 stories: Chromium 110 views and Firefox 66, no sideways scroll or spill; one
    console error, the Storybook server's `/favicon.ico` 404.
  - Every wave 10 part renders on the server with the `evil` links (the four "wave 10 batch N"
    blocks).
- **For verification (QA and security):**
  - SearchField's Clear is 36px inside the field under a coarse pointer (a main-entry part since
    wave 1; SiteSearch uses it). Decide whether it grows to 44px, which moves every search field's
    padding.
  - CookieSettings posts the ticked `cookies` with `accept` and `reject` too; the README says the
    server ignores them there. Check that the app recipe reads it that way.
