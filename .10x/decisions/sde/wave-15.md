# SDE: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027 ·
**Site:** `~/Documents/ui-site`, branch `build`, pushed to the private repo `emilirgi18/ui-site` on the owner's word (2026-12-25: "Yes, create it") · **State:** S0 to S9 done (live at ui.irgi.eu, on the owner's Vercel); the package's findings fixed on `fix-site-findings` for 0.5.1, not pushed

## Built so far

| Step | Site commit | What |
|---|---|---|
| Base app | `6b23060` | A fresh Next.js 16.5.3 app with Tailwind 4.3 (PostCSS plugin), React 19.1, TypeScript 5.9, as `create-next-app` makes it, written by hand (no `npx` of an uninstalled package); builds |
| Install test | `219fa81` | `npm install @emilirgi/ui` (0.5.0), the README's two stylesheet lines, its dialog example: 44 seconds of commands to a built, themed page with a working dialog |
| Frame | `5342609` | SiteHeader with the current section, ThemeSwitch (kept in `localStorage`, set before paint; in the bar from 1024px, in `menuEnd` below), SiteFooter `minimal`, docs pages as PageTop around DocsLayout, placeholders for `/`, `/docs`, `/examples`, an icon. axe 0 on every page at 1440, 390 and 320 in light and dark; no sideways scroll |
| Docs engine | `bd1e29e` | See below; proved on the Select page (Select, SelectItem, SelectSection) |
| Main page and guides | `691db5a` | See "The main page and guides (S2)": the main page, Install, Server Components, nine guides, an index page per entry, the changelog |
| App parts A | `ed4dcc6` | See "The app parts A (S3)": 39 pages for Foundations, Forms and Dates |
| App parts B | `6ba6836` | See "The app parts B (S4)": 60 pages for Navigation, Overlays, Feedback, Data, Accounts and Helpers; framed examples |
| Site parts | `a40ea5c` | See "The site parts (S5)": 80 pages for `@emilirgi/ui/site` in its 13 groups; 48 frames |
| Charts and adapter | `9634fdc` | See "The charts and the adapter (S6)": 22 chart pages and 6 React Hook Form pages; every export on a page |
| Example apps | `d184265` | See "The example apps (S7)": four apps under `/examples`, each with every file of its code; the main page's apps section |
| Verification | `7578dd7` | See "Verification (S8)": every route checked at five sizes, every link, every route without its script, 110 claims; the site's own 404, touch sizes, forms that post before their script |
| Fix wave | `160ce8e` | See "The fix wave": the site's own fixes the trial of 0.5.1 found (the AddToCalendar helpers' links, the recipes' copies); not pushed |

## The docs engine (S1)

- **One registry:** `content/docs.ts` lists every page (slug, title, one-line description, group,
  entry, `parts`). The route (`app/docs/[[...slug]]`, all static, unknown paths 404), the
  navigation, search and the tests read it. A page's text is `content/docs/<slug>.mdx`.
- **Generator** (`scripts/build-data.ts`, run by `predev` and `prebuild`, about 2.7 s) writes
  `generated/` (not committed): the API, a loader per page and per example, headings, the search
  index. It stops the build on a page without its MDX, a part the entry does not export, an example
  that does not exist or is on no page, a link to no page, and a part whose types import a module
  that is not installed.
- **API from the installed package only** (`lib/api.ts`): the TypeScript checker over the four
  entries' `.d.ts` gives 806 exports (297 parts, 36 functions, 1 hook, 8 values, 464 types) with doc
  comments and props; defaults come from the compiled `.js` (a destructured parameter, or a style
  recipe's `defaultVariants` in its own or an imported file: 384 props have one); where a part runs
  from its module's `'use client'`. Props declared outside the package fold into one list per
  package (React Aria's, React's), React Aria's deprecated names marked.
- **Code shown is code run:** `<Example name="forms/select/items" />` renders
  `examples/forms/select/items.tsx` and shows that file under it, coloured by Shiki at build time.
  Examples that hold state or pass functions start with `'use client'`; the rest are server files.
- **Page:** the MDX text in `Prose`, each Example outside it (Prose styles every descendant), then
  the API (the import line; per part its doc comment, where it runs, its props in a
  DescriptionList), then the types declared beside the parts. OnThisPage and PostPager from the
  same data.
- **Search:** SearchTrigger in the header (Ctrl+K, ⌘K, `/`), the index fetched once from the static
  `/search.json` and searched in the browser (camel-case names match by their words); `/search`
  answers a GET before any script, with SiteSearch and SearchResults.
- **Tests** (`node --test`, no new download): coverage (each value on exactly one page, each type
  beside a documented part or named; the published types and the modules export the same values)
  and content rules (`.example` contacts, no phone numbers, no house numbers, https links, no
  placeholder text, example lines within the 70-character code column, site links to pages).
  Two tests wait, marked `todo`: full coverage (3 of 342 values documented) until S6, and the
  adapter's runtime exports until `react-hook-form` is installed (a new download: asked for in S6).
  The content rules were probed with a page that breaks each one; all fail it.
- **Checked:** `next build` and `tsc` clean; axe 0 and no sideways scroll on `/`, `/docs`, Select,
  `/examples` and `/search` at 1440, 390 and 320 in light and dark (30 views); the Select page's 27
  claims in Chromium (every keyboard sentence, the description and the error wired to the control,
  the disabled option, the shown code equal to each file, Copy, both Shiki colours, every link, the
  search dialog, `/search` and the header link with scripts off, a 404 for an unknown path).
- **Seen, not fixed:** Ctrl+K within about 100 ms of Escape closing a Select's list does nothing
  (the list is still leaving); from 150 ms it opens the search.

## The main page and guides (S2)

- **Main page** (`/`), from the package's own parts only: a SplitHero beside a live orders screen in
  an AppFrame (a SegmentedControl switches the week; the chart is an AreaChart, a Sparkline on a
  phone, where the hero's picture is a short band); the four entries with their part counts read
  from the installed package (165, 84, 35, 13); a section of live parts (a DataTable to sort and
  search, a DatePicker that refuses weekends, a BarChart); the numbers each part is held to (7:1,
  44px, 121 parts that send no script, no network requests of its own) with links to six guides;
  three steps to start; a brand ActionBand. Every section is one screen at 1440x900 and 1024x768.
- **Getting started:** the introduction rewritten from the README, Install (this site's own
  `app/globals.css`, checked equal by a test; the corrected dialog example, live), Server Components
  (every part of every entry, server-safe or in the browser, read from the modules), Changelog.
- **Nine guides** from the README's facts: forms and server actions (a live ContactForm on a server
  function that checks and answers, stores and sends nothing; it answers the same as a plain post
  with scripts off), dark mode (a dark region of a light page, live), your brand (one set of parts
  in a sky brand, light and dark, live), touch screens, accessibility (what React Aria handles, what
  the package checks, what is yours, what the checks don't cover), motion, your router, links from
  data, the content security policy.
- **An index page per entry** lists every export (192, 100, 37, 13) in its groups: the app parts by
  the package's folders in the README's order, the site parts in `content/site-groups.ts` (13
  groups; the build stops on a site export in none or in two). Each name links to its page once it
  has one; until then search finds it there (399 search entries).
- **Changelog:** the package's CHANGELOG.md at tag v0.5.0, copied into the site (the package does
  not ship it: finding 8), split into releases, the commit hashes dropped, dated from npm's publish
  times, shown in the package's Changelog part. The build stops if its newest release is not the
  installed version.
- **Fixed in the engine:** MDX hands its wrapper one element, the page's content, so in S1 every
  example sat inside Prose after all; the wrapper now opens it into its blocks (examples and the
  releases outside Prose, checked in the browser). A code block whose first line is a file comment
  takes it as its title; two blocks of one name on a page stop the build (axe found two scroll
  regions named "css code" at 390px).
- **Header:** the default `centre` bar wraps the theme buttons to two rows at 1024px (S0 checked
  1440, 390 and 320 only); `variant="split"` fits the action, the search and the theme choice. Get
  started now goes to Install (it went to /docs, the same as the Docs link).
- **Deviations:** no section for the example apps on the main page until S7 builds them (a card to
  an app that does not exist would be a promise); no size budgets there, since the published package
  does not state them (they are the repository's CI limits).
- **Checked:** `next build` and `tsc` clean; `npm test` 13 pass, 2 todo; axe 0, no sideways scroll
  and no console error on all 20 pages at 1440, 390 and 320 (six of them in light and dark at all
  three); the main page shot section by section at 1440, 1024, 390 and 320; 31 claims in Chromium
  (the hero's week by pointer and keyboard; sort, search, a weekday and a refused Saturday; the
  contact form's browser check, the action's answer under its field with focus and the typed values
  kept, the thanks; the dark region's ground; the brand's button colours; the changelog's five
  releases, dates and no hashes; every export listed; the run-where counts; code titles; search for
  an export with no page; 98 links and anchors; examples and releases outside Prose; no console
  error), and S1's 27 again.

## The app parts A (S3)

- **39 pages, 72 examples and 5 server files.** Foundations 16 (Wrap, Grid, Stack, headings and
  text, Button, ButtonRow, ToggleButton, Toolbar, TextLink, ArrowIcon, Kbd, Photo, IconTile, Mark,
  Disclosure, SkipLink). Forms 18 beside Select (TextField, Checkbox, RadioGroup, Switch,
  SearchField, ComboBox, NumberField, Slider, SegmentedControl, TagInput, ColorField, FileUpload,
  PasswordField, OneTimeCode, Honeypot, the Field parts, SettingsSection, SaveBar). Dates 5
  (DateField, TimeField, Calendar, DatePicker, TimeSlots). 75 of the 342 values and 73 of the 464
  types now have a page.
- **Each page:** what the part is for, its examples with their code (a server function or rules
  file shown beside the example that uses it), keyboard and screen readers or notes, then the API
  from the `.d.ts`.
- **Server functions:** the FileUpload, PasswordField, OneTimeCode and Honeypot examples send to
  server functions that check and answer and keep nothing. PasswordField's runs `unmetRules` on the
  server. FileUpload's and OneTimeCode's check in their own lines, because the package's helpers
  can't run there (finding 11); the pages say why.
- **Photographs:** three from the package's demo set (the Westfjords valley; the Vidareidi road at
  1200 and 1800), credited on the Photo page (public domain; Sanshiro Kubota, CC BY 2.0; via
  Wikimedia Commons; resized and converted to WebP). The demo logos serve Mark and IconTile, plus a
  new black mark for the dark tile.
- **The site's own fixes:** `main` takes `tabIndex={-1}`, so the skip link's Enter puts focus in it
  (checked). Code takes a `label`, so each declaration block in a Types section names its own
  region (axe `landmark-unique` on Grid, FileUpload, PasswordField, Calendar and TimeSlots).
  `react-aria-components ~1.23.0` joins the site's dependencies for the Field parts page, with
  `npm install --offline` (it was in the tree as the package's own dependency; nothing downloaded).
- **Claims corrected while checking:**
  - The pending button stays focusable and ignores presses.
  - ButtonRow is the full width of its box.
  - SearchField posts with `name`.
  - ColorField's swatches give a colour a name when it has none.
  - The Calendar's Tab order is the month buttons, then the chosen day or today.
  - The Toolbar's 240px box puts Bold, Italic and the list button in the menu.
  - Dropped as not what 0.5.0 does: the ComboBox page's second Escape and match count, and the
    DatePicker's phone panel.
- **Checked:**
  - `npm run data`: 806 exports, 57 pages, 80 examples, 553 search entries.
  - `tsc` clean; `npm test` 13 pass and 2 todo (658 of 806 exports have no page yet); `next
    build` 64 pages.
  - All 61 routes at 1440 light, 390 dark and 320 light: axe 0, no sideways scroll, dark kept on
    reload. No console error except React #418 on the TimeField and Calendar pages (finding 10).
  - Each of the 72 example boxes shot alone at 1440 light and 390 dark, and looked at.
  - 50 claims in Chromium. Foundations: the skip link's stop and focus move; the pending button's
    width; `aria-pressed`; the Toolbar's More menu at 240px and its arrow keys; Disclosure's
    `until-found` and the accordion; Photo's lazy load and positions; IconTile on dark. Forms:
    validation at once; select-all's mixed state; SearchField's Enter, Escape and clear;
    ComboBox finding Pärnu for "parnu", and its empty label; NumberField's clamp and formats;
    SegmentedControl's arrows; TagInput's comma and validate; ColorField's 1F6 to #11ff66; the
    three server answers ("246 810" posted as typed); Honeypot; the Field parts' describedby.
    Dates: DateField's min; the Calendar's unavailable Sunday; DatePicker's posted value and a
    typed Saturday refused; TimeSlots' taken time.
  - S1's 27 claims and S2's 31 again.

## The app parts B (S4)

- **60 pages, 79 examples, 14 server files and 5 shared files.** Navigation 11 (Tabs, Breadcrumbs,
  Pagination, NavMenu, SideNav, AppShell, AppHeader, BottomNav, PageHeader, Wizard, ProgressList).
  Overlays 7 (Dialog and Drawer, Sheet, Popover, Tooltip, HoverCard, DropdownMenu,
  CommandPalette). Feedback 7 (Alert, Toast, Spinner, Skeleton, ProgressBar, Meter, EmptyState).
  Data 14 (Badge, Avatar, Card, LinkCard, Table, DataTable, ListView, Tree, TagGroup,
  DescriptionList, Stat and StatCard, ListCard, ProfileCard, SettingsCard). Accounts 19 (AuthLayout,
  the six account forms, RecoveryCodes, SessionList, AvatarField, ConfirmDelete,
  OnboardingChecklist, PlanCard, PlanPicker, UsageMeters, PaymentMethod, InvoiceList, MemberList,
  InviteForm and InviteList). Helpers 2 (the class name helpers, RouterProvider).
- **The main entry is complete:** every export of `@emilirgi/ui` has a page. In all, 192 of the
  342 values and 214 of the 464 types; what is left is `/site`, `/charts` and
  `/react-hook-form` (S5 and S6).
- **Server functions:** every account form, the Wizard, SessionList, AvatarField, ConfirmDelete,
  the onboarding's "Hide this", PlanPicker, MemberList and the invites post to a server function
  that checks again and keeps nothing. A failed sign-in has one answer for both fields; "forgot"
  and the sign-in link answer the same for every address; sign-up drops a filled honeypot as if
  it worked; reset posts the link's token back; the password rules run again with `unmetRules`.
  AvatarField checks for 500 kB, under Next.js's 1 MB body limit for a server function.
- **The engine grew:**
  - Framed examples. `<Example frame="…">` runs a whole-page example on `/frame/<name>` (outside
    the site's header and footer, `noindex`) and shows it in an iframe with Phone 390, Tablet 768
    and Desktop 1280 widths and a link to it alone. AppShell (two), AppHeader, BottomNav and
    AuthLayout (two) use it. The site's pages moved into an `app/(site)` route group, so `/frame`
    has only the root layout.
  - A `.tsx` file whose name starts with `_` is a shared file, not an example (`_icons.tsx`,
    `app-shell/_ladu.tsx`). An `<Example …/>` may run over several lines. `also` may name another
    example's file, for one example that renders another (AuthLayout around the sign-in and
    sign-up examples).
  - A page title that is one long word ("PasswordChangeForm") may break, so a 320px screen has no
    sideways scroll.
- **Icons:** eight line icons drawn inline in `_icons.tsx` (no icon package is installed).
- **Links that stay on the page:** the examples with BottomNav, PageHeader's tabs or an AppShell
  use paths with a `RouterProvider` whose `navigate` sets the path in state, so a press marks the
  new page current without leaving the docs (finding 14 rules out `#/` links there).
- **Fixed while checking:**
  - The account button in the AppHeader example is named by its words (axe
    `label-content-name-mismatch`: "Your account" did not hold the visible initials).
  - The header and bottom-bar frames have an `h1`; the shell's list is an `h2`.
  - The PageHeader example's trail is named apart from the site's own breadcrumbs
    (`landmark-unique`).
  - The Skeleton example's loading box is a `group`, since a plain `div` can't take a label.
  - The sign-in page shows `actions.ts` once (two code regions shared a name).
  - ConfirmDelete's buttons say "Delete the shop", not the default "Delete account".
  - The Wizard example clears its own error as the visitor types. With the browser's check, the
    error cleared on blur and the button moved under the pointer (finding 9 again).
  - `initials` and `pageRange` are called in client parts (finding 12).
- **Checked:**
  - `npm run data`: 806 exports, 117 pages, 159 examples, 739 search entries.
  - `tsc` clean; `npm test` 13 pass and 2 todo (400 of 806 exports have no page yet); `next
    build` 117 docs pages and 6 frames.
  - The 60 pages and 6 frames at 1440 light, 390 dark and 320 light, in axe: what it found is
    fixed above, except finding 13. No console errors; dark mode stays after a reload. Then a
    pass over all 126 routes at the same sizes, which stopped at 262 of its 378 checks when the
    session ended: nothing new beyond finding 13. S8 runs it again in full.
  - The S4 claims: 110 of 110, in Chromium. They open every overlay, run every form's post,
    sort, search, reorder and expand, move focus by keyboard, and switch the frames' widths. The
    S1, S2 and S3 claims rerun: 27, 31 and 50 pass (the S3 skip-link check now allows 400 Tabs,
    since the docs menu has 60 more links).
  - Each of the 79 example boxes shot alone at 1440 light and 390 dark, and looked at.
  - No U+202F or U+2009 in the S4 pages' dates (SessionList, PlanCard, InvoiceList, InviteList,
    UsageMeters write 24-hour times and day-month dates in `en-GB`).

## The site parts (S5)

- **80 pages, 94 examples (48 on frames), 9 server files and 12 shared files,** in the 13 groups
  of the site entry. Page frame 7, Heroes 3, Sections 4, Features and figures 7, People and words
  7, Pictures and media 8, Places and contact 6, Posts and work 8, Events and booking 7, Shop 9,
  Docs and help 9, Settings and sharing 4, Structured data 1.
- **Coverage:** 292 of the 342 values and 407 of the 464 types are on a page. The 107 exports
  left are `/charts` and `/react-hook-form` (S6).
- **Two invented companies:** Skard leads walks in the Westfjords and the Faroe Islands and sells
  prints (`_skard.tsx`, `_photos.ts`); Ladu, the stock app from S4, carries the product heroes,
  the docs, help, changelog and status pages (`_ladu-site.tsx`). Addresses are a street and a
  town; contacts are `.example`; ratings, figures and quotes are invented and the pages say so.
- **Server functions,** each checking again and keeping nothing: ContactForm, SignupForm,
  Honeypot, Booking, ProductHeader (the cart count in the header follows), Cart (lines rebuilt
  from the post), OrderSummary's code, Helpful and CookieSettings.
- **Photographs:** five more WebP copies from the package's own `.storybook/public/demo` (no
  download), and its drawn scenes, loop video and captions; each page credits what it shows.
- **Not on the page:** the structured data examples show the JSON as text, so the docs say
  nothing in schema.org about an invented company; the page shows the `<script>` as code.
- **The engine:** `build-data` refuses a file shown twice on one page (two code blocks of one
  file are two scroll regions with one name, axe `landmark-unique`).
- **Fixed while checking:**
  - A bare `{count}` in an MDX line stopped `next build`; it is in a code span now.
  - The AnnouncementBar example wraps the bar in an `<aside aria-label>` (finding 16), and its
    link has a target (axe `skip-link`).
  - The film's MediaCard says where it goes in its line, with no `aria-label`. axe's
    `label-content-name-mismatch` joins the title and the line with no space ("roadA"), so no
    name passes; the line is better for everyone anyway.
  - The `.ics` text is a CodeBlock, not a `<pre>` (axe `scrollable-region-focusable`).
  - DocsLayout, HelpHome and ProductHeader under the fixed SiteHeader get the header's room by
    hand, as the package's stories do (finding 18).
  - ZoneNote's page says `{city}` is the zone name's last part ("Faroe"), not a city name.
  - "1 posts" in the TagFilter example.
  - Finding 3: the SiteHeader and ThemeSwitch pages say where the switch fits.
- **Checked:**
  - `npm run data`: 806 exports, 197 pages, 253 examples, 1008 search entries.
  - `tsc` clean; `npm test` 13 pass and 2 todo; `next build` clean.
  - The 80 pages and 48 frames at 1440 light, 390 dark and 320 light: axe, console errors and
    sideways overflow. 380 of 384 checks clean; the four left are EventCalendar's hydration error
    (finding 17, three sizes) and StatusBoard's dark warning box (finding 13).
  - The S5 claims: 25 of 25, in Chromium. Every server function's post and answer, the browser's
    own check stopping Booking with no time, ProductHeader moving an unavailable size and refusing
    sold out, the cart's quantity posting by itself and Remove, the Gallery dialog's keys and focus
    return, BeforeAfter's keys, ScrollRow's Next, VideoFrame loading on Play with captions, Hours'
    status line, AddToCalendar's four links, ThemeSwitch and `applyTheme`, Ctrl+K search, the
    cookie and announcement bars, TagFilter in place and Back.
  - Every frame shot at 1440 light and 390 dark on contact sheets, and looked at.
  - Not run: the S1 to S4 claims again, and the full pass over every route; S8 runs both.

## The charts and the adapter (S6)

- **28 pages, 50 examples, 8 shared files and a server file,** in three groups:
  - **Charts (17):** every ready-made with its layer, from BarChart and Bars to SmallMultiples and
    Sparkline.
  - **Chart frame (5):** Chart with Band and ReferenceLine; "Data and scales" (the data types);
    "Reading a chart without the picture"; live data (`useRollingData`); "Words and languages"
    (`chartLabels`).
  - **React Hook Form (6):** a whole booking form with a server action, FormField, text fields,
    choices, checkbox and switch, file and colour. The forms guide links to them.
- **Coverage:** 342 of 342 values and 464 of 464 types are on a page. Both `todo` tests from S1
  pass now (full coverage, and the adapter's runtime exports).
- **react-hook-form 7.94.0** is installed from npm, asked first (2026-12-28: "Yes, start S6").
- **Invented data, made in code:** Skard's walkers by walk and month, the rain and heat at
  Ísafjörður, Ladu's orders a day, deliveries and first-day times from a seeded generator. Nothing
  is random at build time; only the live-data example draws numbers, in the browser.
- **The engine:** a page of types alone (the charts' data types) gets `import type { … }` and a
  Types entry in "On this page", with no API heading.
- **Fixed while checking:**
  - The waterfall's compact euro axis set `minimumFractionDigits: 0`: Node wrote "€200.0k" and
    Chromium "€200k", so the page hydrated with #418 (finding 19). The Data page says why.
  - The chart words table (51 rows) is built in a client file: from a Server Component the server
    HTML stopped at row 33 and the page hydrated with #418 (finding 20). The page says why.
  - The Heatmap page said the readout names the row; it names the column and the value only
    (finding 21), and the page says so. The "Reading" page said every series at an x is read out;
    each move reads the x, then the focused series and its value.
  - The Data page said `xFormat` writes the ticks; it writes the readout and the table, and a
    number axis's ticks; a time axis writes its own.
  - The colours example's second chart took the wrong two walks (`slice(1)` after a filter).
  - Ladu's shop was 0 every Sunday, which read as a gap on four charts: it has short Sundays now.
  - The waterfall's step names were cut at 1440 ("Private…", "Transp…"); they are one word now.
  - The thin segmented bars had no key for their colours: a tall bar for every walk sits above the
    rows and names them.
  - The two Selects in the forms said "Select an item"; they say "Choose a walk".
- **Checked:**
  - `npm run data`: 806 exports, 225 pages, 303 examples, 1112 search entries, no problems.
  - `tsc` clean; `npm test` 15 pass, 0 todo; `next build` clean.
  - The 28 pages at 1440 light, 390 dark and 320 light: axe, console errors and sideways
    overflow. 84 of 84 checks clean.
  - The S6 claims: 20 of 20, in Chromium. The keys (arrows, series, Home, End, Escape), the table
    with a gap as "No value" and its CSV, the pointer readout, an index axis, Other in a pie,
    pinned colours and a highlight, empty and pending, named bands and lines, the waterfall's
    totals, Pause on live data, German words and summary, the segmented bar and sparkline names;
    the booking form's every rule on an empty send with focus on the first, the server's "full"
    answer then a booking that resets, ISO dates and a rule across fields, numbers or null, ids and
    lists, booleans, File[] and #rrggbb with a refused file.
  - Every example shot at 1440 light and 390 dark on contact sheets, and looked at; the changed
    ones shot again.
  - Not run: the S1 to S4 claims again, and the full pass over every route; S8 runs both.

## The example apps (S7)

- **Four apps under `/examples`,** each in `app/(apps)/examples/<app>` under the root layout only
  (no site header), each for an invented company. `/examples/code/<app>` shows every file of an
  app, read from its folder at build time (files first, `_` folders last).
  - **Dashboard (Ladu, 4 pages).** Today: stats against last Friday and the week before, two weeks
    of orders, low stock, the latest orders. Orders: 105 in a DataTable with search, sort and single
    selection; `?order=` opens one (read on the server since S8); its details sit in AppShell's
    inspector; Mark as sent goes through a server function and a toast. Reports: orders a day,
    takings by product, orders by weekday, drawn on the server. Settings: a form that posts with or
    without the script, and three switches that save with a toast. Every figure comes from one
    seeded list of orders.
  - **Shop (Skard prints, 6 prints).** The grid; a print with its size and frame (one printed small
    only, one sold out large, two left of one); Add to cart; the cart with quantities and Remove;
    the order summary (free delivery from €100); a checkout page that stops where a payment provider
    would start. The cart is a cookie set by server functions (httpOnly, scoped to the shop, a week).
    It follows the visitor with or without the script, and is checked on every read: unknown and
    sold-out lines are dropped, quantities capped.
  - **Company site (Fernlow, 21 routes).** The package's recipes, copied into `_recipes` as they are
    but for their addresses: `company.ts` sets `base` and `sitePath`, and six recipes build their
    links from it (finding 23). One page per recipe. The home, pricing and jobs pages, a 404 for
    every other address and an error page are written for the example. The classes sign-up and the
    job application post to server functions; the CV is checked by its first bytes, 5 MB at most.
  - **Accounts and booking (Fernlow for the Clayhouse studio, 7 pages).**
    - Sign-in: the example has no accounts, so it always says no and points into the app.
    - Sign-up: the rules, the terms and a honeypot.
    - Home: the first steps (they can be hidden) and the studio's calendar.
    - Team: roles, Remove behind its confirmation, invites, Resend.
    - Billing: the plan, usage, the card, invoices, Change plan.
    - The studio's public pages: its classes, and a booking page that each class's Book a place
      fills in. The server function looks the class up again and refuses a full one, or more people
      than places.
- **The main page** gains "Four apps built from it" (the S2 deviation). `/examples` is a card per
  app, with Open and See the code.
- **The S4 member list example** said "anu would leave the shop", because MemberList posts the
  member's id. The example now finds the name in a shared `members.ts`, and the page says `member`
  is the id.
- **Fixed while checking:**
  - The first dashboard draft came from three separate generators that disagreed (about 60 orders
    a day on the chart, 3 in the table). Every figure now comes from one list.
  - A click on an orders row selected it, then the page lost its state at once: AppShell remounts
    the page when its inspector comes or goes (finding 24). The dashboard always passes an
    inspector, empty when nothing is chosen.
  - 105 rows made a 5,700px page: the table scrolls in its own 560px box.
  - The shop's "How we print" was a Section, a whole screen for three cards. It sits under the grid
    now.
  - On a phone the example bars ran past one line and cut "See the code" (finding 26). They now say
    "An invented shop", and so on.
  - On the code views, each file's section and its code region had the same name (axe
    landmark-unique), and long paths ran past 320px. The sections are unnamed now (each code block
    is a region named by its path), and paths wrap.
  - The dashboard's list cards were h3 under an h1; they are level 2 now.
  - Billing's Change plan linked to `#plan-picker`, an id PlanPicker sets on no element. The
    section has its own id.
- **Checked:**
  - `npm run data`: 806 exports, 225 pages, 303 examples, 1112 search entries.
  - `tsc` clean; `npm test` 15 pass (the content test now reads the apps); `next build` clean.
  - The S7 claims: 19 of 19 in Chromium, four of them without the page's script (settings, Add to
    cart, the sign-up's server errors, a booking). What they cover:
    - `?order=` and a row click open the details, and Mark as sent answers.
    - The settings' errors come from the server.
    - The cart: add, the count, update, remove, a sold-out size, a forged cookie dropped.
    - The classes sign-up, and the job application, where a text file named .pdf is refused by its
      bytes.
    - Sign-in, sign-up, the first steps, the team and the plan.
    - Book a place fills in the booking; a full class and too many people are refused.
  - 44 routes (every app page, the code views, `/`, `/examples`, the member list page) at 1440
    light, 390 dark and 320 light: axe, console errors and sideways overflow. 132 of 132 clean.
  - Every link on 42 pages followed (1,057). All land but 24 in the company recipes, which reach 20
    pages no recipe provides and land on the example's own 404 (finding 25).
  - Every app page shot at 1440 light and 390 dark on contact sheets, and looked at.
  - Not run: the S1 to S6 claims again, and the full pass; S8 runs both.

## Verification (S8)

- **How it was checked** (Chromium 1228 from playwright-core, against `next start` on the built
  site; the scripts are in the session's scratchpad, not the repository):
  - Every route the build answers: the pages it prerenders (from `prerender-manifest.json`) and
    the ones rendered on demand, each with a sample address. 329 routes.
  - Five views of each: 1440 light and 1440 dark (axe, console, sideways scroll); 390 dark as a
    touch phone, `pointer: coarse` (axe, console, sideways scroll, and every target probed); 320
    light (axe, console, sideways scroll); 1280 with the browser's default font size at 32px
    (sideways scroll, and text that 200% newly cuts off).
  - The touch probe: every link, button, field, summary and labelled box, scrolled to the middle,
    then hit-tested 21px above and below its centre and 11.5px each side: 44px tall (the package's
    own bar on a coarse pointer) and 24px wide (WCAG 2.5.8). A link inside a sentence is left out;
    a checkbox or radio counts by its label.
  - Every `<a href>` in the server HTML of every route followed: same-site addresses must answer 200,
    a `#fragment` must name an id on its page, outside links must be https, mail on `.example`.
  - Every route with the page's script off: it answers, has its `h1` and `main`, shows 85% or more
    of the text it shows with the script, and every form on it can post.
  - The claims again: S1 to S4 rewritten (35, picked by risk: the scripts were lost with their
    session), S5 25, S6 20, S7 19, and 11 for S8's fixes.
- **What the first pass found, fixed in the site:**
  - An unknown address got Next.js's bare 404, with no landmark (axe `landmark-one-main`, `region`).
    The site has its own now: the header, a `main` and the package's NotFound, still a 404.
  - The props tables' "And N more" was a plain `<details>`, 28px tall on a phone (107 on 48 pages).
    It is the package's Disclosure under an `h4`: 56px, and a text fragment or the browser's find
    still opens it.
  - Links standing alone were the in-sentence TextLink, 24 to 28px on a phone: the frame link "Open
    it on a page of its own" on 59 pages, the code views' lists, and six examples. The package's
    rule is `arrow` for a link that stands alone, and its touch guide gives `touch-target` to small
    controls: the frame link and four examples take `arrow`; the code views' lists, the skip-link
    menu and a ruled list take `touch-target`, the code views' rows 20px apart on a coarse pointer.
    The class-names Chip, a part of the reader's own, takes `touch-target` too, and its page says so.
  - The orders page read `?order=` with `useSearchParams`, which renders only in the browser: the
    page was empty without its script. The server reads it now and passes it in; the details panel
    still comes with the script, since it reaches the shell through an effect (finding 24's
    workaround).
  - The React Hook Form examples' forms had no `method`, so a press before the script ran sent a GET
    with the name and email in the address. They post now (Next answers a plain POST with the
    page), and the whole-form page says what happens before the script.
  - The CookieBar and SplitHero examples answered through a function in the browser, so without the
    script their buttons did nothing (`action="javascript:…"`). Both post to a server function
    through `useActionState` now, as every other form in the docs, and their pages say so.
  - The AppShell example's comment said its links change the address's `#`; they are paths, kept on
    the page by RouterProvider (S4).
- **What the checks were wrong about, fixed in the checks:** a checkbox in a 44px label read as
  13px (the label is the target); a field's date segments are parts of one field; the slider's
  input sits in React Aria's 1px hidden box (its track is 44px); a 200% root font size set by CSS
  leaves the breakpoints at 16px, which no browser setting does, so the 1280 view uses Chromium's
  own default font size instead. The rewritten S3 claim for Disclosure passed on a panel that starts
  open, and `window.find` does not open `until-found` panels at all: the claim now uses a text
  fragment on the closed Warranty panel.
- **Seen, not the site's to fix:**
  - A `notFound()` below the root (a shop print that does not exist, the company example's 404
    sample) sends an empty HTML body (`<html id="__next_error__">`, status 404) in Next.js 16.5.3,
    and the not-found page appears only once the script runs. A 404 that no route matches renders
    in full, as the site's own does. Prerendering the company sample changed nothing; it stays.
  - The examples of BottomNav, PageHeader and AppShell link to paths (`/orders`, `/customers`):
    RouterProvider keeps a press on the page (S4, finding 14 rules out `#/`), but a new tab or a
    press before the script reaches the site's 404.
  - 104 in-page anchors in examples name nothing on their page (`#walks`, `#/billing/card`): a press
    stays on the page.
  - At 200% text the SplitHero's AppFrame preview cuts the bottom of its screen, a picture of the
    product rather than text to read.
- **Checked** (the full pass, links, scripts-off and claims ran on the build before the last link
  fixes; the 13 routes those fixes touch were then checked again in every view on `7578dd7`, with
  the S8 claims):
  - `npm run data`: 806 exports, 225 pages, 303 examples, 1112 search entries.
  - `tsc` clean; `npm test` 15 pass; `next build` exit 0 with no warning.
  - 1,645 checks on 329 routes: 1,616 clean; no failed page and no sideways scroll in any view,
    200% text included. The 29 others: React #418 on the Calendar, TimeField and EventCalendar
    pages (findings 10 and 17); the dark warning Alert and StatusBoard at 4.46:1 (finding 13);
    date segments under 24px on the DateField and TimeField pages (finding 27); the company 404
    sample's own 404.
  - Touch: 7,653 targets on 329 pages. 501 were under the bar on the first pass, 219 on the final
    one, 77 once the last link fixes were checked again (13 routes, every view). Of the 77, 70 are
    inside package parts (findings 28 and 29), 6 are range inputs inside a 44px track and one is a
    code-view path wrapped onto two lines. 742 more are 24 to 44px wide, which WCAG allows.
  - 109,980 links on 329 pages: every one lands but the recipe links (finding 25), the router
    paths above and the in-page anchors above.
  - Without the script: every route reads and every form posts (63 to server functions, 7 GET
    searches, 6 posts back to their page), but the company 404 sample (above).
  - Claims: 110 of 110 (S1 to S4 35, S5 25, S6 20, S7 19, S8 11).
  - The 36 app pages and 16 docs pages shot at 1440 and 390, light and dark, on contact sheets,
    and looked at.
  - Not run: lint (the site has no linter; ESLint would be a new download, which needs the owner's
    word); Safari, real phones, a screen reader by ear (not here).

## The fix wave (0.5.1, branch `fix-site-findings`)

On the owner's word (2026-12-28: "Now let's fix found bugs"), the package's findings are fixed in
the ui repo on `fix-site-findings`, cut from `main` at `df9e32c` (0.5.0) and fast-forwarded to
`fix-readme-install-example`: 27 commits, 23 patch changesets, so the fixes ship as 0.5.1. The site
then moves to 0.5.1 from npm (the site never patches the package). Pushed, merged and released as
0.5.1 on the owner's word, and the site moved to it (below).

- **Tests first where a test can see it:** every fix but the CSS-only ones (27, 29) has a test that
  fails without it and passes with it. 1,089 tests in 101 files (main: 1,076).
- **A build rule for findings 11 and 12:** `check-dist` walks every entry's barrels and fails when one
  exports a lowercase non-hook value from a `"use client"` module (the toasts are exempt). On 0.5.0's
  source it names exactly the nine helpers.
- **The full check** (`check:full`: both type checks, lint, format, tests, contrast, build, publint
  and attw, size, Storybook and its a11y pass) is clean: 300 stories in two themes, 0 violations;
  every contrast pair passes, the status tints included. The "everything" size is 243.89 of 244 kB.
- **The trial:** the packed package in a copy of the site (its own `node_modules`, nothing
  downloaded; the user's `next dev` untouched), built with `next build`:
  - a Server Component and a server function call `cleanCode`, `checkFiles`, `formatFileSize`,
    `initials`, `normalizeHex` and `pageRange`, and the page prerenders (11 and 12);
  - every route in S8's five views: 1,639 of the site's 1,645 checks clean (S8: 1,616). No #418 on
    any route (10, 17, 19), no target-size on the date and time fields (27), no contrast failure on
    the Alert and StatusBoard pages (13). Left as in S8: the company journal's 404 sample (5) and
    the split hero cut at 200% text (1);
  - touch targets under size: 8 (S8's final count: 77). Six range inputs and one wrapped path as in
    S8; the trust page's status link was the site's copy of the recipe, fixed there (`160ce8e`);
  - the trial found one more: with the AnnouncementBar's link kept whole (26), it was 22px tall in
    the 44px bar on a phone, where before it was cut away and never measured. Fixed (`abacd81`);
  - the funnel at 390 reads "0" and "4,000" (22);
  - 109 of 110 claims: the German labels claim counts 52 label rows, as `chartLabels` gains `cell`.
    The page and the claim say 51 until the site moves to 0.5.1.
- **After the trial:** the owner found the scrolling DataTable's header see-through (31), fixed in
  `b74454b`; at phone width its columns were too narrow (32, as in 0.5.0), fixed in `dd53b6d`. The size lines follow
  the measured sizes (ADR-022), the owner told: the app set to 245 kB (244.02 kB with 31) and the
  site set to 110 kB (109.18 kB since `abacd81`, which the first full run did not cover).
- **A flaky test:** Select's "opens from the keyboard" failed once in a full run under load and
  passed alone three times and in the next full runs; it runs two axe passes in one test.
- **Held back:** finding 4's sweep of single props (996 of 2,176 have no doc comment; fixed after the release on
  `fix-prop-docs`, below) and finding 6
  (an escape from Prose: the owner's call; fixed on `fix-prose-parts`, below).
- **When the site moves to 0.5.1:** drop the workarounds the findings table names (the notes on the
  dates, Alert, Heatmap, Data and Wizard pages, the AnnouncementBar wrapper, the hand-written header
  room, the chart's own minimum, the empty inspector), count 52 rows on the labels page, and read
  the changelog from `node_modules`. Done in site `4b89881` (below).

### 0.5.1 released, and the site on it (2026-12-28)

- **Merged and published** on the owner's word ("merge it and publish 0.5.1"): #13 into `main` by a
  fast-forward (`df9e32c..dd53b6d`; its CI green, `check:full` clean on `dd53b6d` with 1,093 tests);
  the Release run opened Version PR #14 with the 23 changesets, merged by squash (`d28f51d`,
  "chore(release): version packages (#14)"); the next Release run published `@emilirgi/ui@0.5.1`
  through trusted publishing, with provenance (SLSA v1), and tagged `v0.5.1`. npm's `latest` is
  0.5.1; the registry answered 404 for about 80 s after the publish.
- **The site on 0.5.1** (the owner: "update the site to 0.5.1"), site `4b89881`: `^0.5.1` from npm;
  the notes on the TimeField, Calendar, Alert, Heatmap, Data, Waterfall and Wizard pages gone, and
  BottomNav's says hash routes work; the server functions call `cleanCode` and `checkFiles`, and
  `initials` and `pageRange` run in Server Components; the AnnouncementBar wrappers replaced by
  `label`; `below-header` in place of the hand-written header room; the waterfall's own minimum and
  the dashboard's empty inspector gone; the labels page counts 52 rows. The release notes come from
  the package's own CHANGELOG.md (finding 8): the site's copy is gone, and the data build stops when
  `lib/site.ts` names another version than the one installed. The site's column test found one more
  line over 72 characters (the add-to-calendar helpers), fixed in the same commit.
- **Checked on the 0.5.1 build** (`next build`, then `next start` on 127.0.0.1): the site's tests,
  15 of 15; every route in S8's five views: 1,639 of 1,645 checks clean, as in the trial (the
  journal's 404 sample, finding 5; the split hero cut at 200% text, finding 1); no #418; 7 touch
  targets under size (six range inputs, one wrapped path); 110 of 110 claims (labels at 52); the
  three server actions with the script off and on: "246 810" and "123-456" accepted after
  `cleanCode`, a PDF received with `formatFileSize`'s size, a `.bin` refused by `checkFiles` (with
  the script on, the field refuses it and nothing is sent).
- **Pushed** on the owner's word (2026-12-28: "push the site when it's done"): `build`
  `7578dd7..4b89881`, with `160ce8e`, both scanned first (no private address, token or secret
  file). Vercel deployed it in about 90 s: ui.irgi.eu's footer says 0.5.1, the labels page counts
  52 rows, the changelog lists 0.5.1, `/nope` gives the site's 404; the orders table's header is
  solid there, its labels in the middle (0px off), dark and light, at 390 too, no console errors.

### Finding 4: a doc comment on every prop (2026-12-28, branch `fix-prop-docs`)

- **On the owner's word** ("fix finding 4's doc comments"): branch `fix-prop-docs` from
  `origin/main` (`d28f51d`), commit `71ef0e6` with a patch changeset (`prop-doc-comments`). 589 of
  the 1,435 props the package declares had no doc comment: 996 of the site's 2,177 rows on 297
  parts showed a type and no words. Each now has one, written area by area from the code (its
  values, its default, where its classes land). Only comments changed (every file equals its
  committed version without doc comments, whitespace and trailing commas), apart from two types:
  Button's, ButtonLink's and Badge's look props were documented on their cva keys, which the build
  writes out again without comments, so `ButtonVariantProps` is now an interface over cva's type
  (Badge has one too), with the same values.
- **The check:** `scripts/check-docs.mjs`, `docs:check` in `npm run check` after the build (about
  2 s). It reads the published `.d.ts`, as the site and an editor do, and fails on a component's
  own prop with no doc comment; `--list` names each by source file and type. It first read `src`,
  which missed the cva props: the site's own reader found them.
- **Checked:** `check:full` clean (1,093 tests, a11y 0 on 300 stories in both themes, every size
  line); `npm run check` again after the cva types and the check's move to `dist`; the packed build
  read by the site's `readApi` in a scratch copy: 0 of 2,177 rows without a doc (996 on 0.5.1). Not
  pushed.
- **Next:** a skill for coding agents on its own branch from `71ef0e6` (the owner: "Yes, write it
  here after the commit"): below.

### A skill for coding agents (2026-12-28, branch `agent-skill`)

- **Why** (the owner asked whether the package needs one; yes, small): the types now say what each
  prop does; what an agent gets wrong is what they can't say. The site, built with an agent's
  help, showed it: AnnouncementBar in a second `<aside>`, the header's height as padding,
  server-safe examples marked `'use client'`, uploads and codes checked by hand, chart options that
  did nothing.
- **Built** in `768f691` (patch changeset `agent-skill`), from `71ef0e6`: `skill/SKILL.md` (find
  the part first; server and browser; words, locales and dates; the landmarks, headings and header
  room the parts bring; forms and the server-side checks; the role colours; charts; links and the
  content security policy; a check before done) and `skill/parts.md`, the 342 exports of the four
  entries by group with their first doc line and "(browser)". `scripts/skill-parts.mjs` writes the
  map from the published types (`npm run skill`); `skill:check` in `npm run check` fails when it is
  stale or an export has no doc (the three cva class builders got one). `check-docs.mjs` and the
  map share `scripts/read-types.mjs`. `skill` is in `files`; the README's "With a coding agent"
  links it into `.claude/skills` (Claude Code's docs say a symlinked skill folder is followed; a
  copy is the fallback) or points an `AGENTS.md` at it.
- **Checked:** `npm run check` clean (1,093 tests; the map current); `npm pack` carries
  `skill/SKILL.md` and `skill/parts.md`; the README's link command resolves in a scratch project.
  Not tried with an agent building a page. Not pushed. Left for later: an `llms.txt` and a page
  about it on the docs site.

### Finding 6: Prose leaves parts alone (2026-12-28, branch `fix-prose-parts`)

- **The owner's pick** (2026-12-28: "Go with 1"), of three: Prose skips anything inside a part, in
  place of an escape attribute the site would add by hand (2) or a separate docs wrapper (3). A
  breaking change, so before 1.0.
- **Built** in `9269ea3` (minor changeset `prose-leaves-parts`), from `768f691`: Prose's element
  rules sit under one nested `:where()` that matches a plain element in the box outside any
  `[data-slot]`, or one inside a part's `[data-prose-text]` outside any part within it. The box,
  its children's spacing and a part's line height stay outside it. Callout, Alert, Disclosure,
  TabPanel, Card and the FAQ answer mark their text box. Every part said to carry `data-slot` did
  not: a scan of every story (React's tree walked in jsdom) found 21 in-flow parts without one
  (Typography, Breadcrumbs, Pagination, TabList, TabPanel, Table's frame, the chart frames,
  AvatarGroup, SkeletonText, DialogFooter and others); they have one now, and
  `src/lib/part-roots.test.tsx` fails when a part's outer element has none (layout parts,
  portalled overlays, chart layers and React Aria's hidden helpers aside) or no story renders it.
  The `ProseWithParts` story; the README's Prose lines, Prose's doc comment and the skill say how
  a site's own component keeps its look (`data-slot`) or lets Prose style its text
  (`data-prose-text`).
- **Checked:** `npm run check:full` clean: 1,096 tests, 301 stories × 2 themes with 0 axe
  violations, every size line under (the site set 243.95 of 245 kB). In Chromium on the story,
  light and dark, 1440 and 390: Breadcrumbs, the button, tabs, the card frame and the code block
  keep their look; links, lists and code in the five text boxes take Prose's; no sideways scroll.
  With `71ef0e6` and `768f691` in PR emilirgi18/ui#15 (CI green), merged into `main` by
  fast-forward on the owner's word (2026-12-28). For 0.6.0 (the owner: "0.6.0 first"), then 1.0.0.
- **0.6.0 published** (2026-12-28): Version PR #16 squash-merged as `2142d43` on `main`'s CI
  (its own run was held for approval); npm `latest` 0.6.0 with provenance, tag `v0.6.0`.
- **Dependabot's PR #12** (15 dev tools, lockfile only), refreshed onto `9269ea3`, failed
  `part-roots.test`: its newer Vitest's jsdom throws on `URL.createObjectURL` for a FileUpload
  story's chosen picture. The test stubs object URLs as the FileUpload and account tests do
  (`b94adea`, pushed to the PR's branch); its CI on the newer tools passed (build, Storybook and the
  sweep included), and the owner merged it ("Yes, merge PR #12": squash, `64f752f`).

### The site on 0.6.0, and what it found (2026-12-28, branch `fix-site-findings-060`)

- **The move** (site `c40dd44`, local): 0.6.0 installed, `lib/site.ts` and the release date. The
  page's split around its examples stays, for width now (an example wants the column, the text
  68 characters); its comment says so. Held back from `build`: on 0.6.0 alone the props tables
  lose their code style (below). It goes out on 0.6.1.
- **Compared with the live site** (0.5.1) on six pages, then a scan of all 225 docs pages for text
  in a part inside Prose that Prose no longer styles: only DescriptionList's terms and values
  (5,563 bits of code: every props table's names and types) and Disclosure's own heading (140,
  meant: Prose's 30px margin no longer leaks into it). Code blocks unchanged.
- **Three fixes**, PR emilirgi18/ui#17 (`9db770c`, `4e18c63`, `78e06f0`, on `64f752f`):
  AnnouncementBar's room before its link (the owner's report: "no space between the words and
  link"; since 0.5.1 the space ended a box that does not wrap, 0px; a 4px gap now, patch);
  DescriptionList's terms and values marked `data-prose-text` (patch); the recipes' ActionBands
  (the owner's report: the About page's spacing; `mt-auto pt-16` went inside the band's panel, so
  a full section left it touching: About at any width, the home, Services and Thank you on a
  phone; a wrapper now, 64px above every band). The site's copies of the band fix pushed on the
  owner's word (site `83e21bb`, "also push the site's spacing fix").
- **Checked:** `check:full` (previous tools) clean, the full set at 244.04 of 245 kB; the site
  built on the branch's tarball: 330 pages, 15 tests, the rescan clean, 64px above each band and
  4px in the bar at 1440 and 390. PR #17's CI on #12's tools passed (run 52340946166); Auto-fix on
  for it on the owner's word. Merged on "CI is green, merge it": `main` fast-forwarded
  `64f752f..78e06f0`.

### 0.6.1, and the site on it (2026-12-28)

- **Published.** Version PR #18 (`cf9e219`, the version, CHANGELOG, the two changesets gone): its
  own CI held for approval (not clicked); merged on `main`'s CI on `78e06f0` (run 52343204173) at
  the owner's word ("Main's CI passed, merge it"): squash `00dce22`. npm `latest` 0.6.1 with
  provenance, tag `v0.6.1`, Release success.
- **`main`'s CI on `00dce22` failed** on one test, a flake: `forms.test.tsx` > Select > "opens from
  the keyboard, picks with the arrows and returns focus". The pick, the close and the button's
  text held; only `expect(trigger).toHaveFocus()` came before React Aria moved focus back. The
  same code passed three times on `78e06f0`. Fixed in PR #19 (`4217d75`, test only, no
  changeset): the check waits with `waitFor`, as the other popups' tests do; the other bare focus
  checks follow focus a part moves itself. Under a loaded CPU the old check failed 2 runs in 40
  at line 109, the new one none in 40. CI passed; Auto-fix on at the owner's word; merged on
  "check it" after "merge it when CI passes": `main` fast-forwarded `00dce22..4217d75`.

### The install test on 0.6.1 from npm (2026-12-28, the owner's word: "Yes, run the install test")

- **As for 0.5.0:** the fresh Next.js 16.5.3 app of site commit `6b23060` (React 19.1, Tailwind
  4.3, TypeScript 5.9) in a scratch folder; `npm install @emilirgi/ui@0.6.1` (10 s, 13 packages);
  the README's stylesheet lines and its dialog example word for word; the README's skill link
  (`.claude/skills/emilirgi-ui` to the package's `skill/`: SKILL.md and a 408-line parts.md);
  `next build` 5 s. Added, for 0.6.x: a Server Component page with Prose around plain HTML and
  a DescriptionList.
- **Checked in Chromium, all 13 pass:** the button themed (the action colour, 44px, 8px corners);
  the dialog opens, its field 44px; an empty email refused; a sent one closes it, focus back on
  "Invite someone", no reload; no console errors (the bare app's missing favicon answered by the
  check: create-next-app would add one). The server page arrives as HTML and, without
  JavaScript, Prose styles it (h2 27px, code chips, TextLink's background underline); the
  DescriptionList keeps its own look and its term's and value's code take Prose's chip.
- **Finding (docs, small):** Prose rendered unstyled until `@emilirgi/ui/site.css` was added. The
  README says so in its `/site` section, not in Install, so a reader who stops at Install and
  then uses a `/site` part gets plain text. Fixed in PR #20 (`1f0a709`, patch changeset, README
  only; the skill and the docs site's Install page already named it): CI passed, Auto-fix on at
  the owner's word, merged on "merge it when CI passes": `main` fast-forwarded
  `4217d75..1f0a709`. Version PR #21 (`0dfaf91`: the version, CHANGELOG, the changeset gone; its own
  CI held for approval, not clicked) squash-merged on `main`'s CI on `1f0a709` (run 52355020274)
  at the owner's word ("Main's CI passed, merge it"): `9a03b0b`. Published: npm `latest` 0.6.2 with
  provenance, tag `v0.6.2`, Release and CI success on `9a03b0b`; the packed README's Install has
  the `site.css` line.

### WebKit in place of Safari, toward 1.0 (2026-12-29)

- **The owner's word changes the 1.0 rule.** "I dont have safari"; asked, the owner has no phone to
  test on ("No phone to test on") and chose the WebKit download ("Yes, download it"). 1.0 now rests
  on WebKit here for Safari, WebKit's iPhone emulation for touch, and Orca listened to by the
  owner; real phones and VoiceOver are left out and named in 1.0's release notes.
- **WebKit:** Playwright's WebKit 27.2 (build 2405, `webkit-ubuntu-24.04.zip` from
  cdn.playwright.dev, 112 MB; its `ffmpeg-1013` helper came with it), in `~/.cache/ms-playwright`.
  It needed `libevent-2.1-7t64` and `libavif16`, which the owner installed with apt.
- **Every story (301 × light and dark) in WebKit,** on `main` at 0.6.2 (`9a03b0b`): a scratch copy
  of `scripts/a11y-stories.mjs` with WebKit in place of Chromium and page or console errors
  counted. Full axe with contrast, 320px reflow, 200% text: 0 violations. Errors: 3, none the
  package's: the Avatars story's 404 is its own `/does-not-exist.jpg` (Chromium asks for it too;
  WebKit shows the initials "MP", labelled, no broken image), and one "ResizeObserver loop
  completed with undelivered notifications" in the DataTable story (light), a browser notice, seen
  in 1 of 602 loads while other checks ran beside it and in 0 of 20 loads alone in WebKit and in
  Chromium.
- **Keyboard at 1440 and touch in WebKit's iPhone 15 emulation (393px): 20 of 20.** Dialog: focus
  inside, Tab and Shift+Tab kept in, Escape and "Save name" close it with focus back on "Rename".
  Select: Tab reaches it, arrows open and pick ("Team"), focus back, Escape changes nothing.
  DataTable: Enter on a header sorts and reverses, arrows move rows, Space selects. DateField:
  digits fill day, month, year (`born` = 2001-06-05), ArrowUp steps a segment. DatePicker: the
  calendar opens, moves and picks by keyboard (13/03/2027). By touch: the dialog closes and
  reopens, the Select picks "Business", the table sorts on a tapped header and selects a row by
  its 44px box, the DatePicker takes a tapped day (15/03/2027). No errors. Three first-run fails
  were the checks' own: the Dialog story opens already open, so focus had nowhere to return;
  "Orders" also matched "All orders" (name matching is a substring); the tap aimed at the hidden
  input under the checkbox's label.
- **Orca skipped** on the owner's word ("Skip Orca"). No screen reader listened to by ear: React Aria's
  own screen-reader testing and the axe sweeps stand in, and 1.0's release notes name it with real
  phones and VoiceOver. Nothing in the README or the docs site speaks of 0.x, so 1.0.0 changes no
  words. Left: 1.0.0 as the same code, on the owner's word.
- **1.0.0 prepared** on the owner's word ("Yes, prepare 1.0.0"): PR #22 (`cb87633`), one major
  changeset whose notes say what 1.0 means, what was checked and what was not. CI passed; Auto-fix
  on at the owner's word; merged on "merge it when CI passes": `main` fast-forwarded
  `9a03b0b..cb87633`. Version PR #23 (`e550297`: 1.0.0, the notes in the CHANGELOG, the changeset
  gone; its own CI held for approval, not clicked) squash-merged on `main`'s CI on `cb87633` (run
  52548315395) at the owner's word ("Yes, merge it", then "merge it"): `0a5e10b`. **1.0.0 published:**
  npm `latest` 1.0.0 with provenance (2026-12-29 15:21 UTC), tag `v1.0.0`, Release success.
- **The site on 1.0.0** (site `bcfbb37`, pushed on the owner's word: "move the site"): 1.0.0 and the
  dates of 0.6.2 and 1.0.0; build 330 pages, 15 tests. Against live (0.6.1): the footer reads
  "Version 1.0.0"; the changelog adds only the 1.0.0 and 0.6.2 notes, nothing dropped; the bar 4px
  and 64px or more above each band; the docs scan finds only Disclosure's own headings (meant). The site stays on
  0.6.1: 0.6.2 changes no code.
- **The site on 0.6.1** (site `d639b7f`, the held 0.6.0 commit amended before any push; pushed at
  the owner's word, "move the site and push it"): build 330 pages, 15 tests. Against the live
  site: the bar 4px (live 0), 64px or more above every band; the scan of 225 docs pages finds
  only Disclosure's own headings (meant); the props tables match live but for Disclosure's
  heading 10px higher (Prose's margin no longer leaks); the changelog pages add only the 0.6.x
  notes and two prop lines, nothing dropped.
- **When the site moves to it:** the docs engine can keep examples inside Prose (S2's split of
  each page into Prose and examples, in `mdx-components.tsx`, is no longer needed).

## The install test (the 1.0 checklist's "quick to adopt")

- **Path:** three steps from the README, nothing missing for a render: the install, `@import` and
  `@source` in `globals.css`, the example page. `next build` clean (TypeScript included).
- **Result:** the orange action, 44px controls, the dialog opens with focus inside, a required field
  refuses an empty send.
- **Timing caveat:** npm served 0.4.0 for a few minutes after the release (its cache and the
  registry's download route lagged); a new user would not meet that.

## Findings for the package

Every row fixed on `fix-site-findings` shipped in 0.5.1 (2026-12-28), and the site moved to it in
`4b89881`: the rows' "not pushed" and "At 0.5.1" notes are done.

| # | Part | What the site met | Fix | State |
|---|---|---|---|---|
| 1 | README install example | `onSubmit={close}` lets the browser submit the form: the page reloads to `/?` and focus is lost; the dialog only seems to close | `preventDefault()` then `close()` | Fixed on `fix-site-findings` (`2f3fa67`, patch, from `fix-readme-install-example`); not pushed |
| 2 | README install example | The form has no spacing: Send touches the field (0px) | `Stack as="form" gap={4}` (the package's own layout part) | Same commit |
| 3 | SiteHeader and ThemeSwitch docs | ThemeSwitch put in `end` wraps to two rows on a 390px bar (on purpose, for large text). The README's header example shows the two places for a LanguageSwitch (`end` hidden under a width, `menuEnd`) but not for ThemeSwitch. At 1024px the `centre` bar with an action, the search and the switch wraps the switch to two rows too; `split` fits | The docs site's SiteHeader and ThemeSwitch pages show both places and what fits `end` at 1024px | Done in S5 (site `a40ea5c`) |
| 4 | Doc comments | 996 of the 2,176 props the package declares have no doc comment, and 15 parts have none (Heading, FieldLabel, PopoverArrow, MenuItem, MenuSeparator, TabList, Tab, TabPanel, TableHeader, TableBody, Column, Row, Cell, RuledRow, TagFilter). The props tables come from the types, so those rows show a type and no words | Doc comments in the package, written part by part as S3 to S6 write each page, released as 0.5.x; the site then moves to it. S6: `chartLabels` has no doc comment, and most of the chart frame's props have none | Fixed: the 15 parts and `chartLabels` (`001eb5b`, in 0.5.1); every other declared prop on `fix-prop-docs` (`71ef0e6`, patch), kept so by `docs:check` in `npm run check`; not pushed |
| 5 | README, CodeBlock | The README's Shiki pair, `github-light` and `github-dark`, fails 4.5:1 on CodeBlock's own grounds: in light the orange and red go down to 3.02:1, in dark the comments are 2.77:1 (measured over every colour each theme gives the site's examples). `github-light-default` and `github-dark-default` keep 4.64:1 and 4.58:1 | The README (and the CodeBlocks story's fixture) uses the `-default` pair | Fixed on `fix-site-findings` (`d83dbee`, patch); not pushed |
| 6 | Prose | Prose styles every descendant (`:where([data-slot='prose']) :where(ul, a, …)`), with no way out, so a live part inside it takes the text styles. The site keeps each example outside Prose (from S2 for certain: see the engine fix above) | Prose skips anything inside an element with `data-slot` and styles again a part's `data-prose-text` box (the owner's pick, 2026-12-28: "Go with 1") | Fixed on `fix-prose-parts` (`9269ea3`, minor: breaking, before 1.0); merged into `main` (PR #15), for 0.6.0 |
| 8 | The package's files | 0.5.0 does not ship its CHANGELOG.md: `files` is `dist` and `bin`, and npm 7 and later no longer add a changelog by themselves. A site or an app can't show the notes of the version it installed | Add `CHANGELOG.md` to `files` (0.5.x); the site then reads it from `node_modules` in place of its copy | Fixed on `fix-site-findings` (`d949cbf`, patch); not pushed. At 0.5.1 the site can read the notes from `node_modules` |
| 9 | ContactForm (any field with the browser's check) | After the browser stops an empty send, the error under the field still being typed in clears when that field blurs. The press on Send blurs it, the button moves up (27px on the forms guide at 1440) before the release, and the first click after fixing the last field does nothing; the second sends. Seen in Chromium with the pointer. S7: the same on SignInForm, SignUpForm, InviteForm and Booking (22px on the sign-in page at 1440); Enter, or leaving the field first, sends at once | Keep the error's room until the next send, or clear a shown error as the field changes rather than on blur | Fixed on `fix-site-findings` (`8a1bd72`, patch: a shown error is checked again as the field is typed in); not pushed |
| 7 | Select's story and tests | They use `defaultSelectedKey` and `onSelectionChange`, which React Aria 1.23 deprecates on Select for `defaultValue` and `onChange` (the site's examples use the new names) | Move the story and tests to the new names | Fixed on `fix-site-findings` (`fe36548`, no changeset: story and tests only); not pushed |
| 10 | TimeField, Calendar | Node 22's ICU (78.2) writes a narrow no-break space (U+202F) before "PM" in a 12-hour time, and thin spaces (U+2009) around the dash of a two-month heading ("June – July 2027"); Chromium 149 writes plain spaces. The server's text and the browser's differ, so React reports a hydration mismatch (#418) on the site's TimeField and Calendar pages; the parts read and work the same after | Write U+202F and U+2009 as plain spaces in the text the package formats (the date segments' literals, the range heading), or draw that text only after hydration, as the still calendar does | Fixed on `fix-site-findings` (`523bb4e`, patch: `DateText` and `plainSpaces`; test `fbd673a`); not pushed. At 0.5.1 the two pages drop their note |
| 11 | FileUpload, OneTimeCode, ColorField, Field | `checkFiles`, `acceptsFile`, `formatFileSize`, `cleanCode`, `normalizeHex`, `fieldStyles` and `inputStyles` ship in modules marked `'use client'`, so a server function or Server Component that imports them gets a client reference. Calling `cleanCode` or `checkFiles` in a server function throws ("Attempted to call cleanCode() from the server…"): the send answers 500 and the page shows Next.js's error. The README says to clean the code on the server with `cleanCode(code, 6)`, and `checkFiles`'s doc says a server can run the same rules | Move the pure helpers and the class strings to modules without `'use client'`, as `password-rules.js` already is, with a test that calls each from a server module | Fixed on `fix-site-findings` (`1225d1a`, patch: server-safe modules, and a check-dist rule); not pushed. At 0.5.1 the two actions can call the helpers |
| 12 | Avatar, Pagination | `initials` and `pageRange` are pure, but the package exports them from `data/Avatar.js` and `navigation/Pagination.js`, both `'use client'` (`lib/initials.js` itself has no directive; Avatar re-exports it). A Server Component that calls either gets "Attempted to call initials() from the server…", and `next build` stops on that page | Export the pure helpers from modules without `'use client'`, as for finding 11, with a test that calls each from a server module | Same commit. At 0.5.1 the two examples can be server parts |
| 13 | Alert, StatusBoard | In dark mode the warning Alert's text (#a1a1aa) on its tinted ground (#3f392d) measures 4.46:1, under 4.5:1; axe flags it on the Alert page at 1440 and 390. The info, success, danger and neutral tones pass. S5: StatusBoard's open incident box uses the same ground, and its updates' muted text is 4.46:1 too | Lighten the dark warning tint a step, or set the text on it in the ink colour | Fixed on `fix-site-findings` (`ef5fdc4`, patch: the tint at 8%; `ui-contrast` checks text on every status tint); not pushed. At 0.5.1 the Alert page drops its note |
| 14 | BottomNav, PageHeader | `currentItemId` compares paths and drops everything after `#`, so in an app that routes by hash (`#/orders`) every item covers the empty path and the first is marked (Home in the bar, All in the tabs). SideNav matches exactly and works | When `currentHref` starts with `#`, compare the fragment's path; at the least, say "paths only" in `currentHref`'s doc | Fixed on `fix-site-findings` (`f754b7a`, patch: a `#/` href is read as its fragment's path); not pushed. At 0.5.1 the pages can say hash routes work |
| 15 | Wizard | After Next, focus goes to the new panel's heading "or the panel", but a WizardPanel has no `tabindex`: with no heading, `panel.focus()` does nothing, and focus falls to the page (the Next button is disabled while `onNext` runs) | Give the panel `tabIndex={-1}` before focusing it, as the heading gets | Fixed on `fix-site-findings` (`3b86855`, patch); not pushed. At 0.5.1 the page can drop why |
| 16 | AnnouncementBar | The bar is a plain fixed `<div>` above the header, outside every landmark; axe's `region` flags its text on every page that has one | Render it as an `<aside>` with a label (`labels.region`, "Announcement"), or say in its doc to wrap it in one | Fixed on `fix-site-findings` (`bfdf848`, patch: an `<aside>` named by the new `label`); not pushed. At 0.5.1 the example drops its wrapper |
| 17 | EventCalendar (site dates) | Finding 10's cause in the site entry: `site/dates.ts` writes a range with `formatRange`, and Node 22's ICU 78.2 puts thin spaces (U+2009) round the dash ("7 – 8 June 2027") where Chromium 1228 puts plain ones. EventCalendar is a client part, so its EventList rows hydrate and React throws #418 and draws the tree again; the calendar works after. EventList, EventHeader and Schedule are server-only, so they show the server's text and nothing differs | The same fix as 10, in one helper both entries use: write U+2009 and U+202F as plain spaces in every formatted date and range | Same fix as 10 (`523bb4e`). At 0.5.1 the checks allow no #418 |
| 18 | DocsLayout, HelpHome, ProductHeader | Under the fixed SiteHeader these parts start at the top of the page, so the header covers their `h1`. Section, PageTop and the heroes give the header's room; these leave it to the page, and the stories write `pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))]` by hand | A class in site.css for the room under the header (or the three parts take it, as PageTop does) | Fixed on `fix-site-findings` (`e240c31`, patch: the `below-header` class in site.css); not pushed. At 0.5.1 the examples write the class in place of their calc |
| 19 | Chart axes (`axisFormatter`) | A compact axis passes `maximumFractionDigits: 1` alone. With a currency, Node 22's ICU takes the currency's minimum (2, capped to 1: "€200.0k") and Chromium 149 takes 0 ("€200k"), so the server's ticks differ from the browser's and React throws #418 (the waterfall page). Plain compact numbers agree | Set `minimumFractionDigits: 0` beside the maximum in the compact options, with a test that formats a compact currency | Fixed on `fix-site-findings` (`6f9447d`, patch); not pushed. At 0.5.1 the example drops its own minimum and the Data page its note |
| 20 | Table (from a Server Component) | A Table whose 51 rows are written in a Server Component: Next streams the later rows as lazy chunks, and React Aria's collection, built on the server, renders only the rows it has. The server HTML stopped at row 33 (its second cell missing) and the page hydrated with #418. Rendered alone with `renderToString`, all 51 rows come out | Say in Table's doc to build long tables in a client component (or from `items`); look for a way the collection waits for its children | Fixed on `fix-site-findings` (`d731cf1`, patch: Table's doc and the README say so); not pushed |
| 21 | Heatmap (Cells) | The readout and the live announcement name the column and the value ("Feb: Difference -21 mm") but not the row, so moving down reads only a new number. CalendarHeatmap names the whole day and is fine | Put the row in the readout and the announcement ("2024, Feb: Difference -21 mm") | Fixed on `fix-site-findings` (`da10822`, patch: a new chart label, `cell`); not pushed. At 0.5.1 the Heatmap page drops its note, and the labels page and its claim count 52 rows |
| 22 | Horizontal value axis | On a narrow horizontal chart the tick count's floor of 2 still gives three ticks (`ticks(2)` on 0 to 4,820 is 0, 2,000, 4,000), and once the width is measured the every-other hiding is off. The funnel at 390, with its value labels taking the right, shows "0 2,000 4,000" run together | After measuring, drop ticks whose words would touch, keeping the ends, or allow a single tick | Fixed on `fix-site-findings` (`7542372`, patch); not pushed |
| 23 | Recipes (`company.ts` and six recipes) | The recipes write 37 addresses from the site's root: 16 in `company.ts`'s `pages` and 21 in six recipes (author, coming-soon, job, press, search-results, services). A site that keeps them under a folder, as the example does under `/examples/company`, has to edit each one | One `base` in `company.ts` and a `sitePath()` that every recipe builds its links from, as the site's copy does | Fixed on `fix-site-findings` (`642bedb`, patch); not pushed. The site's copies already build from `base` |
| 24 | AppShell | AppShell wraps its tree in `InspectorContext.Provider` only while `inspector` is set. When an inspector comes or goes, the tree's root changes type and React remounts the whole page under it, so the page's state is lost. On the dashboard a click set a row's selection, the panel came, the page remounted, and the selection was gone | Always render the provider (an empty value when there is no inspector), so the tree keeps its shape | Fixed on `fix-site-findings` (`09e0ed9`, patch); not pushed. At 0.5.1 the dashboard can drop its empty inspector |
| 25 | Recipes (their links) | The recipes link to 20 pages that no recipe provides: ten integration pages, the services' booking page, three press releases and the press kit, five journal posts. A site built from the recipes has to write them, or the links fail | List those pages in each recipe's "Bring along" note, or link only to recipe pages | Same commit (`642bedb`); the site's copies take the notes in site `160ce8e` |
| 26 | AnnouncementBar | The doc asks for "one short line, under 60 characters", but at 390px about 45 fit, and the link is cut along with the text ("… See …"). On a phone the bar's link can be lost | Keep the link whole and cut only the text before it; give the fitting length in the doc | Fixed on `fix-site-findings` (`bfdf848`; the whole link 44px to a finger in `abacd81`, which the trial found); not pushed |
| 27 | DateField, TimeField | A segment is as wide as its text: a one-digit hour is 13px and two digits 22px, under WCAG 2.2's 24px; axe `target-size` flags them on the DateField and TimeField pages at every size | A segment 24px wide at least (`min-w-6`), centred | Fixed on `fix-site-findings` (`d51e232`, patch: `min-w-6` on every segment but the literals); not pushed |
| 28 | Links inside parts | Links that stand alone inside parts are under 44px to a finger, where the touch guide says 44px: SearchResults' titles 24px (the site's `/search`), EventList's and EventCalendar's titles 26px, Cart's line titles 24px, AddToCalendar's three links 24px, ProfileCard's name 26px, ArticleHeader's tag and author 21px, the trust recipe's status link 24px | `touch-target` on each (the rows' spacing checked), or the arrow look where the link ends a block | Fixed on `fix-site-findings` (`46dfeb2`, patch) for the package's parts and the trust recipe. AddToCalendar's 24px links were the site's own helpers example, not the part: fixed in site `160ce8e` |
| 29 | Pricing, PageHeader | Pricing's Monthly and Yearly choice is 40px tall to a finger (`min-h-10`); PageHeader's tab "All" is 18px wide | `pointer-coarse:min-h-11` on the choice; a 44px minimum width on a tab | Same commit (`46dfeb2`) |
| 30 | DataTable (resizable columns) | The resize handle has React Aria's default name, "Resizer", so each column header reads "Customer Resizer" | Name the handle from `labels` ("Width of Customer"), or keep it out of the header's name | Fixed on `fix-site-findings` (`3538626`, patch: `labels.resizer`, "Width"); not pushed |
| 31 | DataTable (`height`) | Found by the owner on the orders page: the header over the scrolling rows is see-through (the rows show through as they scroll under), its tint and line are a 1px strip above the labels, and the labels sit at the top of the row. In a Virtualizer the header is divs, and the tint is translucent | Fill the header's box in a Virtualizer, centre the labels, lay the tint over the surface | Fixed on `fix-site-findings` (`b74454b`, patch); not pushed. Tried in a copy of the site: solid in both themes, labels centred, a plain Table unchanged |
| 32 | DataTable (`height`) | At phone width the scrolling table's columns are 75px each (React Aria's default): "Customer" runs into "Town", "Kuressaare" into the date. 0.5.0 does the same | Wider default columns in a scrolling table, or cells that cut their text | Fixed on `fix-site-findings` (`dd53b6d`, patch): where React Aria sets the widths (`height` or `resizableColumns`), a column is at least 128px unless its `minWidth` says otherwise; a word too long breaks, a label too long ends in an ellipsis. The resizable table had the same at 64px. No text past its cell on the ten table routes at 320, 390, 1280 and 200% text; the orders page also in Firefox. In the docs page's 510px example box the resizable example now scrolls sideways where its columns were squeezed to 93px |

Not the package's: the base app had no `favicon.ico` (a 404 in the console); the frame adds an icon.
Next.js 16.5's build writes an `AGENTS.md` (a note for coding tools); it is committed, as in a
`create-next-app` project, since it comes back on every build.
