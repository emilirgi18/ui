# @emilirgi/ui

## 1.0.0

### Major Changes

- cb87633: 1.0.0 is the same code as 0.6.2. From here the version follows semver strictly: a change that breaks
  your code comes only in a new major version, with what to change written in its notes.
  
  What was checked for 1.0, on 0.6.2's code:
  
  - Every story (301), in light and dark, in Chromium on every change and in WebKit 27.2 (Safari's
    engine): axe with colour contrast, no sideways scroll at 320px, and text at 200%. No violations.
  - `Dialog`, `Select`, `DataTable` and the date fields, by keyboard in WebKit and by touch in
    WebKit's iPhone emulation: focus kept in and given back, picking, sorting, selecting, typing and
    choosing dates.
  - The published package in a fresh Next.js app, set up from the README alone (with 0.6.1).
  
  What was not: Safari's own app, iOS Safari and any real phone or tablet, and screen readers
  listened to by ear (VoiceOver, TalkBack, NVDA, Orca). Keyboard, focus and screen-reader behaviour
  come from React Aria, which its own team tests with screen readers. Firefox was last swept with
  0.4.0.

## 0.6.2

### Patch Changes

- 1f0a709: The README's Install section names `@emilirgi/ui/site.css`: the page sections and `Prose` from
  `@emilirgi/ui/site` need it, and without it they render unstyled. It was only said further down,
  in the section on page sections, so a reader who stopped at Install and then used `Prose` got plain
  text.

## 0.6.1

### Patch Changes

- 9db770c: `AnnouncementBar` puts room between its text and its link again ("company. See the code", not
  "company.See the code"). Since 0.5.1 cut only the text, the space ending it fell at the end of a
  line that does not wrap, where a browser gives a space no width; a gap now holds them apart, and
  the space stays in the words.
- 4e18c63: Inside `Prose`, a `DescriptionList`'s terms and values take Prose's look again: they hold the page's
  own text, so they carry `data-prose-text`. In 0.6.0 the code and links in them lost Prose's style
  (the docs site's props tables showed their names and types as plain, larger monospace).

## 0.6.0

### Minor Changes

- 9269ea3: `Prose` styles an article's plain HTML and leaves the package's parts alone: a chart, Breadcrumbs,
  Pagination, a Card or a Button inside it keeps the look it has in an app, where before it took the
  article's lists, links, margins and line height for every property it did not set itself. The text
  a part holds for you takes Prose's look again: a `Callout`'s or an `Alert`'s body, a
  `Disclosure`'s panel, a `TabPanel`, a `Card` and an `FAQ` answer mark it with `data-prose-text`.
  
  Breaking: `Prose` tells a part by `data-slot` on its outer element. A component of your own inside
  `Prose` still takes its look; give its outer element a `data-slot` to keep its own, and
  `data-prose-text` to a box whose text `Prose` should style again. To carry the mark, these parts'
  outer elements have a `data-slot` they lacked: `heading`, `text`, `label` and `visually-hidden`
  (Typography), `breadcrumbs`, `pagination`, `tab-list`, `tab-panel`, `table-frame` (Table's
  scrolling box), `avatar-group`, `skeleton-text`, `dialog-footer`, `save-bar-status`,
  `toast-region`, `faq-frame` (FAQ with an `aside`), `footer-body`, and in charts `chart`,
  `small-multiples`, `segmented-bar` and `sparkline`. A test renders every story and fails when a
  part's outer element has none.

### Patch Changes

- 768f691: The package carries a skill for coding agents in `skill/`. `SKILL.md` says what the types can't:
  which part fits a need, what renders on the server and what needs a Client Component, where the
  words and dates go, the landmarks, headings and header room the parts already bring, what to check
  again on the server, the role colours, and how to check a page before calling it done. `parts.md`
  lists every part and function each entry exports, with the first sentence of its doc comment and
  "(browser)" on what runs in the browser. `npm run skill` writes it from the published types, and
  `npm run check` fails when it is out of date. The README's "With a coding agent" shows how to link
  it into a project's `.claude/skills` or point an `AGENTS.md` at it. `buttonVariants`,
  `iconButtonVariants` and `badgeVariants` have doc comments.
- 71ef0e6: Every prop the package declares has a doc comment, so an editor's hover and the docs site's props
  tables say what each one does, its values and its default. Before, 589 of the 1,435 props declared
  in the package had none: 996 of the 2,177 rows in the site's tables gave a type and no words (most
  often `className`, `labels`, `locale` and the charts' shared options). `Button`'s and `ButtonLink`'s
  `variant`, `size` and `stretch` and `Badge`'s `tone`, `variant` and `size` had comments in the
  source that the published types lost: `ButtonVariantProps` is now an interface that keeps them,
  with the same values as before. No other type changed. `npm run check` now runs `docs:check` after
  the build: it reads the published types and fails on a prop with no doc comment, and
  `npm run docs:check -- --list` names each one by source file and type.

## 0.5.1

### Patch Changes

- bfdf848: AnnouncementBar is an `<aside>` named "Announcement" (the new `label` prop), so its line is no
  longer outside every landmark. A line too long for the screen now cuts only its text: the link
  keeps its whole label after it, 44px to a finger, where before it was cut away with the text on a
  phone. The doc gives the length that fits: about 45 characters, the link's label included, at
  390px. Found by the docs site.
- 09e0ed9: AppShell keeps the page's state when its `inspector` comes or goes. It wrapped its tree in the
  inspector's provider only while an inspector was set, so the tree changed shape and React remounted
  the page under it: a selection made by the click that opened the inspector was lost. Found by the
  docs site.
- e240c31: site.css has a `below-header` class: the room under the fixed SiteHeader (and an AnnouncementBar),
  plus the gap a hero keeps. `Section`, `PageTop` and the heroes keep that room themselves; a page that
  starts with `DocsLayout`, `HelpHome` or `ProductHeader` gives its first block the class, so the
  header no longer covers its top. The three parts' docs and the README say so. Found by the docs site.
- 6f9447d: Chart axes: a compact axis (from 10,000) sets `minimumFractionDigits: 0` beside its maximum of 1. A
  currency's own minimum of 2 was capped to 1 on Node ("€200.0K") and dropped in Chromium ("€200K"),
  so a server-rendered chart's ticks differed from the browser's and React threw #418; an app's own
  minimum above 1 no longer throws. Found by the docs site.
- dd53b6d: DataTable with `height` or `resizableColumns`: where React Aria sets the column widths, a column is
  at least 128px unless its `minWidth` says otherwise. Before, a phone squeezed the columns to 75px
  (64px when resizable), and labels and words ran into the next column. A table too wide for its box
  scrolls sideways in it, as a plain table does. In such a column a word too long for its cell now
  breaks, and a header label too long for its column ends in an ellipsis beside its sort arrow,
  keeping its whole name for a screen reader. A plain Table is unchanged. Found on the docs site's
  orders page.
- 3538626: DataTable: a resizable column's handle is named from `labels.resizer` ("Width"), so a screen reader
  hears "Width Customer" on the handle and "Customer Width" in the header, in the app's language.
  Before, both carried React Aria's own word, "Resizer". Found by the docs site.
- b74454b: DataTable with `height`: the header that stays on top is solid, so the rows no longer show through
  it as they scroll under, and its labels sit in the middle of the row with the line under them, as
  in a table without `height`. Before, the header's ground and line were a 1px strip above the labels,
  and the labels sat at the top. A Table in a React Aria Virtualizer gets the same: TableHeader fills
  its box and Column centres its label. Found on the docs site's orders page.
- d51e232: DateField, TimeField and the date pickers: each segment is at least 24px wide, its digits centred.
  A one-digit hour was 13px wide, under WCAG 2.2's 24px target size (2.5.8). Found by the docs site.
- 8a1bd72: A field's error follows the typing once it is shown: TextField, TextArea, PasswordField,
  OneTimeCode, ColorField, SearchField, SignupForm and InviteForm re-check the value on each keystroke
  while they show an error, so it goes as soon as the value passes. Before, it went only when the field
  was left: a press on Send left it, the button moved up before the press ended, and the first click
  did nothing (ContactForm, the sign-in and sign-up forms, InviteForm, Booking). Found by the docs
  site.
- f754b7a: BottomNav and PageHeader mark the right item in an app that routes by hash: a `currentHref` of
  `#/orders/123` is read as the path `/orders/123`, and items' hrefs as `#/orders`. Before, everything
  after `#` was dropped, so every hash route marked the first item (Home, All). Found by the docs site.
- da10822: Heatmap: the readout and its live announcement name the cell's row as well as its column ("2024,
  Feb: Difference -21 mm"), so moving down a column reads more than a new number. The heading comes
  from a new chart label, `cell` ("{row}, {column}"). CalendarHeatmap, which already names the whole
  day, is unchanged. Found by the docs site.
- 7542372: Charts: a horizontal chart's value axis no longer runs its words together on a narrow screen. Once
  the width is measured, the words that would touch are dropped, keeping the first and the last (the
  grid lines stay); when even those two would touch, only the last stays. Before, the floor of two
  ticks still gave three ("0 2,000 4,000" in a 390px funnel). Found by the docs site.
- 001eb5b: Doc comments for the 15 parts that had none (Heading, FieldLabel, PopoverArrow, MenuItem,
  MenuSeparator, TabList, Tab, TabPanel, TableHeader, TableBody, Column, Row, Cell, RuledRow and
  TagFilter, whose comment sat above a helper) and for `chartLabels`, so an editor's hover and a
  generated props page say what each is for. The doc comments still missing from single props come
  later. Found by the docs site.
- 523bb4e: Dates and times hydrate: every date and time the package writes (date and time fields, the
  calendars' titles, TimeSlots, the site entry's events, schedule, hours and booking, the charts' date
  labels) writes the narrow no-break and thin spaces (U+202F, U+2009) that Node's ICU puts before "PM"
  and round a range's dash as plain spaces, as Chromium does. The server's text now matches the
  browser's, and React no longer reports a hydration mismatch (#418) on pages with a 12-hour time or a
  two-month calendar. Found by the docs site.
- 2f3fa67: README: the install example's form is a `Stack` (its button no longer touches the field) and stops
  the browser's own submit, so sending closes the dialog in place instead of reloading the page and
  losing focus. Found by the docs site's install test on 0.5.0.
- 642bedb: Recipes (in the repository, not the package): every address they write is built from one `base` in
  `company.ts` with `sitePath()`, so a site that keeps its pages under a folder edits one line, not 37.
  Each recipe's note lists the pages it links to that no recipe makes (the journal posts, the press
  releases and kit, an integration's own page, the services' booking page), and the README says both.
  Found by the docs site.
- 1225d1a: The pure helpers work on the server: `cleanCode`, `checkFiles`, `acceptsFile`, `formatFileSize`,
  `normalizeHex`, `fieldStyles`, `inputStyles`, `initials` and `pageRange` now come from modules
  without `"use client"`. Before, a server function or Server Component that called one got a client
  reference and failed ("Attempted to call cleanCode() from the server"), though the README cleans a
  code on the server with `cleanCode`. The build now checks that every helper an entry exports can
  run on the server. Found by the docs site.
- d83dbee: README: the highlighted-code example takes Shiki's `github-light-default` and `github-dark-default`.
  Over the docs site's examples their colours keep 4.5:1 on CodeBlock's grounds, where `github-light`'s
  orange and red fall to 3:1 and `github-dark`'s comments to 2.8:1. The CodeBlocks story's fixture
  uses the same pair. Found by the docs site.
- d949cbf: The package ships its `CHANGELOG.md`, so a site or an app can show the notes of the version it
  installed (from `node_modules/@emilirgi/ui/CHANGELOG.md`). npm 7 and later no longer add a changelog
  by themselves. Found by the docs site.
- d731cf1: Table's doc and the README say to build a long table in a client component, its rows from
  TableBody's `items`. Rows written in a Server Component stream to the browser in parts, and React
  Aria's collection holds only the rows that have arrived: a 51-row table on the docs site lost its
  rows after the 33rd and failed to hydrate. Found by the docs site.
- 46dfeb2: Links that stand alone inside parts are 44px to a finger, as the touch guide asks: SearchResults'
  titles, EventList's (and so EventCalendar's) titles, Cart's line names, ProfileCard's linked name,
  ArticleHeader's tag and author, and the trust recipe's status link. Pricing's Monthly and Yearly
  choice is 44px tall on a touch screen (it was 40px), and a PageHeader tab is 24px wide at least and
  44px to a finger ("All" was 18px). Found by the docs site.
- ef5fdc4: Alert, Callout and StatusBoard: the warning tint is 8%, as the other tones are. In dark mode the
  secondary text on the 10% tint measured 4.46:1, under 4.5:1. `ui-contrast` now also checks text and
  secondary text on every status tint, over both grounds, so a theme whose tints fail is caught. Found
  by the docs site.
- 3b86855: Wizard: after Next, a panel without a heading takes focus itself (with `tabindex="-1"`, out of the
  Tab order). Before, focus fell to the page, since the Next button is disabled while `onNext` runs.
  Found by the docs site.

## 0.5.0

### Minor Changes

- fb4c4a2: Dark theme: the ground is `#202023` and the raised surface `#2a2a2e`, one neutral family in place of
  the blue-tinted slate. Text is `#f4f4f5`, secondary text `#a1a1aa`, and lines are the text colour at
  the same strengths as before. The inks on filled colours are `#202023`, and the chart grey and
  diverging midpoint are neutral. The orange action and the light theme are unchanged. Every contrast
  pair still passes, and the chart colours pass the palette checks on the new grounds.
- 01a7216: Forms that post without the page's script:
  
  - **FileUpload** with `name`: until the script runs, the field is the browser's own file input,
    labelled, with `accept` and `required` as given, so the form posts its one file. Once the script
    runs, the same input hides and the drop zone shows; a file picked before then is checked and kept.
    The drop zone is no longer in the server's HTML, so it carries no `style` attribute.
  - **Slider** and **RangeSlider** take `name`. A RangeSlider posts both values under it, the lower
    first.
  - **ContactForm** takes `encType` for a URL action, so `multipart/form-data` can carry a FileUpload
    among its `children`.
- 72faff2: Parts a server page can use as they are:
  
  - **Pagination**: `href` also takes a pattern with `{page}` (`/search?q=tea&page={page}`), and
    `labels.page` takes `Page {page}`, so a Server Component can pass them. `page` and `totalPages` are
    kept to whole pages that exist, so a page number from a URL (NaN, -3, 2.5, 999) is safe.
  - **PeopleRow**: `photo` is optional. With no photographs in the row, each person is their initials
    in a circle beside the name and role (four across from 1024px, or from 1280px with bios); where only
    some have one, the others get a 4:5 initials tile.
    The initials come from `name`, or from `initials` when the name is not plain text.
  - **LogoRow**: `logo` is optional; without it the company's name is set as text in its cell.
  - **`titleLevel` 2** on FeatureGrid, FeatureRows, Steps, FAQ, Pricing, MediaCard and PeopleRow, for
    cards straight under the page's h1.
  - **PageTop** (new, `/site`, server-safe): the top of a page without a hero, clear of the fixed header
    with the hero's top room, then a breadcrumb `trail` (the last item unlinked) and its `children`.
    The trail is plain links with Breadcrumbs' look, so it sends no script.
  - `initials` moves to a server-safe module; `Avatar` still exports it.
- 6b62502: Every control outside running text is now 44px to a finger on a touch screen. A new `touch-target`
  utility gives a small control an invisible 44px touch area centred on it, so nothing around it moves.
  It is used on breadcrumb links, standalone arrow links, a toast's action, a tag's Remove, NavMenu's
  links, SegmentedControl's segments, ContactDetails' links and the empty cart's link. SideNav's
  chevron is 44px on touch. NumberField and the shop's quantity field are 46px on touch, so the steps
  and the number are 44px inside the border. The Slider thumb's touch circle is now the full 44px; it
  was 40px.
- 55859ff: Wave 10: docs, help and updates, in `@emilirgi/ui/site`. Parts for documentation, a help centre,
  search, release notes, a status page, theme and language choices, cookie settings and sharing. An
  app that upgrades and changes nothing looks and works the same.
  
  - Docs: `DocsLayout` (grouped navigation, the page, and an `OnThisPage` beside it; a folded "Docs
    menu" on phones), `CodeBlock` (Copy, a title and the language; takes your highlighter's HTML, and
    Shiki's dark colours follow the page), `Callout` (note, tip, warning, danger; `Prose` draws
    Markdown's `> [!NOTE]` alerts the same way) and `PostPager`.
  - Help: `HelpHome` (topics with their counts, the most read, a way to write to you) and `Helpful`
    ("Was this helpful?", a thanks, an optional comment).
  - Search: `SiteSearch` (a GET form to your search page that works before the script),
    `SearchResults` (the count and each hit, the query's words marked ignoring case and accents, never
    HTML from a hit) and `SearchTrigger`. With `onSearch`, Ctrl+K, ⌘K and `/` open a search dialog
    with results as the visitor types; only the newest query's answer shows.
  - Updates: `Changelog` (versions with their changes by kind) and `StatusBoard` (systems, current and
    past incidents; status as an icon and a word).
  - Settings: `ThemeSwitch` (System, Light and Dark, kept through `onChange`, a form `action` or
    both), `LanguageSwitch` (a `<details>` menu or a row of links), `CookieSettings` (native switches
    that post `cookies` and `intent`) and `Share` (your links, Copy link, the device's share sheet).
  - `data-theme="system"` follows the device's setting in CSS, with no script; `applyTheme` sets a
    theme from your own code. The README shows the cookie recipe that avoids a flash.
  - Helpers: `shareLinks` and structured data for search engines (`articleData`, `breadcrumbData`,
    `faqData`, `organizationData`, `localBusinessData`, `productData`, `eventData`, and `jsonLd` for the
    tag's text, escaped so nothing can end the tag).
  - `SiteHeader` takes `menuEnd`, content at the end of the phone menu. `CookieBar` takes `settings`,
    a link to your cookie settings page, and its buttons now wrap instead of running past the edge
    on a 320px screen with large text. `TagFilter` takes `onChange` to filter in place, with the
    address bar, Back and Forward, and `resultsLabel`; it now runs in the browser.
  - `/site` grows from about 97 kB to 108 kB (brotli), with its own lines for the new parts. Pages that
    import only the parts they use pay for those.
  - Content security policy: `CodeBlock`'s `html` from Shiki carries Shiki's colours in `style`
    attributes (the README lists them).
- 526a6d6: Wave 11: accounts and onboarding, in the main entry. Forms and lists for sign-in, settings, billing
  and team pages that post to your URL or server function and show what your server answers; the
  package never signs anyone in, keeps a session, sends an email or reads a card. Every part works
  before the page's script. An app that upgrades and changes nothing looks and works the same.
  
  - Fields: `PasswordField` (your rules, ticked as the visitor types and read as the field's
    description; Show password; a Caps Lock note) and `OneTimeCode` (one field drawn as boxes; a
    pasted "123 456" or "123-456" becomes "123456"; `onComplete` once per full code). Helpers
    `ruleMet`, `unmetRules`, `rulesMinLength` and `cleanCode` check the same on your server.
  - Sign-in: `AuthLayout` (centred or split), `SignInForm` (or "Email me a sign-in link"),
    `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm` and `VerifyCodeForm`, with the
    autocomplete tokens password managers need and a hidden `username` beside every new password;
    other ways to sign in as links or posts.
  - Onboarding and security: `OnboardingChecklist`, `PasswordChangeForm`, `SessionList`,
    `RecoveryCodes` (Copy all and Download once the page runs), `AvatarField` (a native file field and
    a preview) and `ConfirmDelete` (a `<details>` panel; the typed word is the field's `pattern`, with
    `escapePattern` for your own).
  - Billing and team: `PlanCard`, `PlanPicker` (radio cards; the monthly or yearly price shows in CSS),
    `UsageMeters`, `PaymentMethod` (text only), `InvoiceList`, `MemberList` (a role select with Save,
    Remove behind a panel), `InviteForm` and `InviteList`.
  - `Honeypot` now comes from the main entry too (`@emilirgi/ui/site` still has it).
  - Styles in `@emilirgi/ui/account.css`, which `styles.css` takes in. The account forms write no
    `style` attribute; `UsageMeters` draws its fill with `Meter`'s.
  - The main entry grows from about 234 kB to 243 kB (brotli) with everything imported, with its own
    lines for the new parts. Pages that import only the parts they use pay for those.
- af09c8c: Wave 12: charts, in a new entry, `@emilirgi/ui/charts`. Our own SVG, with no chart library and no
  new dependency; nothing else in the package imports it, so an app that upgrades and draws no chart
  loads nothing new and looks the same, apart from the new `chart-*` colour tokens in the theme.
  
  - Ready-made charts: `BarChart` (grouped, stacked, 100%, diverging; vertical or horizontal),
    `LineChart` (straight, smooth or step, with a low–high `band`), `AreaChart`, `PieChart` and
    `DonutChart` (up to 6 parts plus "Other"), `ScatterChart` (bubbles with `size`, a trend line a
    group), `Histogram`, `BoxPlot`, `StripPlot`, `Heatmap`, `CalendarHeatmap`, `WaterfallChart`,
    `FunnelChart`, `BulletChart`, `DumbbellChart`, and three that render in a Server Component:
    `SmallMultiples`, `SegmentedBar` and `Sparkline`.
  - A `Chart` frame and its layers (`Bars`, `Line`, `Area`, `Band`, `ReferenceLine`, `Points`,
    `Bins`, `Boxes`, `Strip`, `Arcs`, `Cells`, `Days`, `Steps`, `Stages`, `Bullet`, `Dumbbell`) for
    your own mix on one set of axes.
  - Your rows as they are: fields or functions for `x` and `y`, dates, numbers or categories found
    from the values, wide or long rows (`seriesBy`), gaps for missing values, "Other" past 8 series,
    colours held by series key, `highlight`, formats for any locale, times in a set time zone, and
    `index` to compare series of different sizes on one axis (there are no second axes).
  - Every chart has a plain summary as its name, a table of its values (the first 1,000 rows; the
    CSV download has them all), a legend or names at the line ends, arrow-key reading with a readout that is read out, the same
    readout on hover and tap, and every word in `labels`.
  - Live and large: `useRollingData` and `live` (a Pause button; keys stay on their value as the
    window moves); lines of any length drawn per pixel column; scatter and strip marks on a canvas
    past 5,000 (`renderer`).
  - Charts render whole on the server with no inline styles, so a strict content security policy
    needs nothing new.
- f83074e: Wave 7: dates and booking. Date and time fields in the main entry, and booking and event parts
  for `/site`. Every value is an ISO string; a site that upgrades and changes nothing looks and posts
  the same.
  
  - New in the main entry: `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `Calendar` (one
    or several days), `RangeCalendar` and `TimeSlots`. The calendars render a still month on the
    server and the live one after the page runs, so a server in another time zone never disagrees with
    the browser; pass `today` to set the day.
  - `pickers` puts month and year menus in a calendar's heading; the year menu lists every year from
    `minValue` to `maxValue`, so a date of birth takes one pick.
  - `Booking` (in `/site`): a calendar of your free days, the chosen day's times, name, email, a note and your own
    fields; posts `date`, `time` and `timeZone` and shows your answer like `ContactForm`.
  - New in `/site`: `EventCalendar` (a month that marks the days with events and lists the chosen
    day's), `EventHeader` (one event's first screen), `AddToCalendar` (four plain links in a
    `<details>`, no script) with `toIcs` for your own `.ics` route, `Schedule` (a programme by day,
    tracks side by side from 1024px) and `ZoneNote` ("Times are Tallinn time", for visitors on
    another clock).
  - `EventList` takes `price` and `when` (your own words for a course's dates).
  - `ContactForm` and `SignupForm` take an opt-in `honeypot="website"` field; `Honeypot` is exported
    for your own forms.
  - `Checkbox`, `Radio` and `Switch` move off React Aria's deprecated parts inside; their props and
    looks are unchanged.
  - Size lines: the app set goes to 236 kB with the date fields, `/site` to 82 kB with Booking and
    EventCalendar; DatePicker alone 75 kB, Booking alone 52.
- e14e473: Wave 8: app data and input. New parts for files, tags, colours, steps, lists, trees and tables, a
  sheet, a hover card, a toolbar that folds into a menu, a details panel beside the page, and an
  adapter for React Hook Form. An app that upgrades and changes nothing looks and works the same.
  
  - Input: `FileUpload` (pick or drop files, checked against types, size and count; it never sends
    them: they post with the form, or your code takes them from `onChange` and shows its progress
    through `status`), `TagInput`, and `ColorField` (`#rrggbb`, with swatches).
  - Steps: `Wizard` (a step list, panels that all stay in the form, and Next that waits for your
    `onNext`) and `ProgressList` for steps that run by themselves.
  - Data: `ListView`, `Tree` and `DataTable` (columns as data; sorting and search built in, or your
    server's with `manualSort` and `manualFilter`). With `onReorder` every row can be dragged, moved
    by keyboard, or moved from a menu its grip opens when pressed; `reorderItems` and `moveTreeItems`
    apply the move. With `height` only the rows in view are drawn; `onLoadMore` fetches the next ones.
  - Overlays: `Sheet` (a phone's panel from any edge, with snap points and swipe to close) and
    `HoverCard` (more about a link, on hover or focus).
  - `Toolbar` takes `overflow="menu"`: `ToolbarAction`s that don't fit move into a More menu.
  - `AppShell` takes an `inspector`: a details panel beside the page from 1280px, resized by its edge
    (drag, keys, or a menu), and a sheet below 1280px; `InspectorButton` opens it. The app frame's
    code grows by about 8 kB.
  - New entry `@emilirgi/ui/react-hook-form`: `FormField` for any part and ready-wired fields for the
    form parts. `react-hook-form` 7.55 or newer is an optional peer; the main entry doesn't need it.
  - Content security policy: a few more inline styles from React Aria and the new parts (the README
    lists them), and `img-src blob:` for `FileUpload`'s opt-in `previews`.
- 8f9cfa1: Wave 9: shop and places, in `@emilirgi/ui/site`. Parts for a shop's pages, a cafe's menu, a
  salon's prices, places to visit, photo rows and before-and-after photos. An app that upgrades and
  changes nothing looks and works the same.
  
  - Shop: `ProductGrid` and `ProductCard`, `ProductHeader` (photos, options, variants and Add to
    cart), `Cart`, `OrderSummary` and `CartLink`. Prices and totals are your strings; the package
    keeps no cart and adds nothing up. The forms post fixed field names (`product`, `variant`, each
    option, `quantity`; `line` and `quantity` pairs, `intent`, `remove`; `code`) to your URL or server
    function, with your `formFields`. They work before the page's script runs. Options are never
    disabled: "Not available" moves the other options to a combination that exists. With a function
    action the cart posts a changed quantity by itself after a pause.
  - `Price` ("Was €30.00, now €24.00"), `Rating` (stars with the number of reviews and where they
    are) and `RatingInput` (five star radios for a review form).
  - Places: `PriceList` (a menu or a price list with marks and their key) and `Locations` (places
    with today's hours, "Open now" in each place's zone, and directions to your map link).
  - Photos: `ScrollRow` (a row the visitor scrolls, with Previous and Next) and `BeforeAfter` (two
    photos split by a divider; the page still scrolls over it on a phone).
  - `SiteHeader` takes `end`, for a `CartLink`, kept in the bar on phones. A long brand name now wraps
    instead of running under the buttons on a narrow screen.
  - `AppFrame` takes `device="phone"`.
  - `/site` grows from about 79 kB to 97 kB (brotli): the shop parts use the form fields' number
    parsing and the radios. Pages that import only the parts they use pay for those.
  - What a visitor chooses or types before the page's script runs is kept when it arrives
    (ProductHeader's options and quantity, Cart's quantities, RatingInput's stars), and the choice and
    the focus ring show before then. A swatch colour with `url(` is drawn empty, so it fetches nothing.
    Names with `$` go into labels as written, the inspector's resize handle included.
  - Content security policy: `BeforeAfter` writes `--split` and `touch-action`, and the new radios
    have React Aria's hidden inputs (the README lists them).

### Patch Changes

- 361ed19: With `SiteHeader` on the page, whatever the browser scrolls to stops clear of the fixed header: a
  control reached with Shift+Tab, an anchor jump, a field an error links to (WCAG 2.4.11). Before,
  only headings in `Prose`, `FAQ` and `Changelog` left that room, and a button reached from the footer
  with Shift+Tab could sit wholly under the header. Headings land where they did, 1.5rem under the
  header; `Changelog` no longer counts an `AnnouncementBar` twice. A page with a fixed header of its
  own sets `scroll-padding-top` on `:root`.
- 7c6138c: A choice made before the page's script runs now shows at once and stays when the script arrives.
  `Checkbox`, `CheckboxGroup`, `Switch`, `RadioGroup` and `TimeSlots` kept drawing the server's state
  until then, so a box ticked while the page loaded looked unticked, and the script then set it back.
  A control you hold gets the choice through `onChange`; the React Hook Form adapter passes it to the
  form.
- dd03cd2: Text typed before the page's script runs stays when it arrives. React keeps it in the page while it
  hydrates, but the fields' next render wrote their own value back, so `ContactForm`, `SignupForm` and
  `Booking` lost a name, an address or a message typed while the page loaded. Fixed in `TextField`,
  `TextArea`, `SearchField`, `NumberField` and `ColorField`: a field you control gets the text through
  `onChange`, and the React Hook Form adapter passes it to the form. A `TextArea` that starts with text
  still gets that text back (React writes it as it hydrates).
- b5a95a1: Before the page's script runs, Tab now enters a radio group on the radio picked at that moment.
  `RadioGroup`, `TimeSlots`, `RatingInput` and `ProductHeader`'s options carried the server's choice
  as the group's tab stop, so after a visitor picked another radio, Tab came back to one no longer
  picked, and an arrow key from there changed their choice. Once the script runs, nothing changes.
  
  `SearchField`'s Clear button and `ComboBox`'s open button are 44px on a touch screen, as
  `PasswordField`'s Show button already was; nothing moves with a mouse.
- ac0caa4: README: a Recipes section linking 17 whole pages built from the parts (about, services, coming soon,
  thank you, error 500, maintenance, search results, author, sitemap, accessibility statement, press,
  trust and data, integrations, job detail, job application, pricing calculator, quotes). The pages
  live in the repository's `recipes/` folder, typed and tested; nothing in the package changes.
- 9dfa619: SignupForm: on screens under 640px, where the field stacks above the button, the field keeps its
  44px height. It was 24px there.
- df689b2: `@emilirgi/ui/site` now installs and loads correctly on macOS and Windows. Its opening-hours helpers
  were built to `site/hours.js` beside `site/Hours.js`; on file systems that ignore case (the default
  on both) the two became one file, so the entry failed to load and bundlers refused it. The helpers
  now build to `site/opening-hours.js`. Nothing you import changes: `Hours` and the `Week`, `DayKey`,
  `DayHours`, `TimeRange` and `SpecialDay` types come from `@emilirgi/ui/site` as before. The build
  now fails if any two files in the package differ only in case.

## 0.4.0

### Minor Changes

- 6050ed4: Forms that show your server's answer can be sent again after a failed send.
  
  - `ContactForm` and `SignupForm`: an error from your server now clears once the visitor edits its
    field. Before, it stayed on the field as a browser validation error, and the browser refused
    every later send until the page was reloaded.
  - `SignupForm` takes `defaultValue`: pass the address back with a `danger` answer so it stays in
    the field (React empties a form after its action runs).
- 0456250: Wave 4: more looks for marketing pages. Every default keeps today's look.
  
  - Heroes: new `SplitHero` (words beside a photo, a screen or a video) and `CentredHero` (centred
    words, alone or above a product screen); `PhotoHero calm="centre"`.
  - New `SignupForm` (an email field and a button, posting to a URL or a server function) and
    `VideoFrame` (a poster that plays on a press, or a short silent loop with a pause button).
  - Header: `SiteHeader over` is see-through over a `PhotoHero` from 1024px and turns solid as the
    hero scrolls away (CSS only); new `AnnouncementBar` above the header; menu panels take `cards`.
  - Feature sections: `FeatureGrid layout="list"`, `SectionHead align="centre"`, `Steps variant="line"`;
    new `FeatureRows` and `FigureBand`.
  - Quotes: `Quote variant="pull"` and `logo`; new `QuoteRow` for two or three quotes.
  - Closing: `ground="brand"`, `photo` and `aside`; `SiteFooter variant="minimal"` with `links`; new
    `ActionBand`.
  - A `ground-brand` class puts any box on the brand colour, and `tokens.css` adds `--color-over-ink`
    and `--color-over-fade` for the see-through header.
- 5841855: Wave 5: prices, photos and contact for marketing pages. Every default keeps today's look.
  
  - `Pricing billing` adds a Monthly and Yearly switch (two radios and a CSS rule, no script) and a
    plan's `yearly` price and link; one plan spans the width with its features in two columns.
  - `FAQ layout="columns"` and `aside` (a box beside the questions that stays in view).
  - `LogoRow variant="wall"` for up to 24 logos split by hairlines; `PeopleRow` takes a `bio` for
    each person.
  - New `Gallery` (`grid` or `mosaic`): each photo a link to its full image, opening large in a dark
    dialog with previous, next, the arrow keys and a count.
  - New `ContactDetails` (the ways to reach you), `ContactForm` (name, email and message to your URL or
    server function, showing your answer, errors and the values typed) and `NotFound` (a missing
    page in one screen).
  - The `/site` size budget goes from 45 to 52 kB for the gallery's dialog; `Gallery` and
    `ContactForm` have their own lines.
- 8251400: Wave 6: a site's other pages, for blogs, portfolios, events, careers and the small print. Nothing
  that exists changes.
  
  - New `PostList` (cards in a `grid`, the first large with `featured`, or dated `rows`),
    `ArticleHeader` (a post's first screen with its byline and cover) and `Prose` (the look for the
    HTML your Markdown tool writes; sanitise what others can write).
  - New `OnThisPage`: a post's contents that marks the heading being read, in view beside the text
    from 1024px and folded above it on a phone.
  - New `ProjectGrid`, `TagFilter` (links to each tag's page, the current one marked) and
    `CaseHeader` (a case study's first screen with its facts and results).
  - New `EventList` (dates shown in the venue's time zone, the full date read to screen readers) and
    `OpenRoles` (jobs by team with a count in your language).
  - New `CookieBar`: Accept and Reject of the same look, posted as a form to your URL or server
    function; while it shows, a focused control scrolls above it and `ActionBar` waits.
  - The `/site` size budget goes from 52 to 55 kB; `OnThisPage` and the server-safe parts have
    their own lines.

### Patch Changes

- b18de8b: A closed `NavMenu` panel draws nothing. React Aria hides a closed panel with
  `hidden="until-found"`, which still painted the panel's padding, border and ground: an empty box
  under each menu in `NavMenu`, and a doubled line under a closed menu in `SiteHeader`'s phone sheet
  and under the bar on a wide screen. `Disclosure`'s `panelClassName` now says to put padding,
  borders and grounds on an element inside the panel.
- 1d05862: `FAQ`: with an `AnnouncementBar`, a jump to a question lands just under the header, as a heading in
  `Prose` does; the bar's height was counted twice.
- 340deae: - `SiteHeader over`: the fade under the white words eases out, so it reads as shade rather than a
    grey band. Its colour is `--color-over-fade`; a dark of the photo's own hue blends best.
  - `CaseHeader`: on a phone the results follow the cover, so the first screen ends on the picture.
- ac68cbc: Text at 200% and wider text spacing (WCAG 1.4.4, 1.4.12) no longer push words out of their box.
  
  - On a wide screen a section, a `Closing` and a hero keep their one or two screens and grow only when
    their words need more; before, the words ran over the next section.
  - A hero's picture (`CentredHero`, `SplitHero`, a post's or a case's cover) fills the room the words
    leave and never makes the hero taller.
  - `SegmentedControl` and underline `Tabs` take a second row rather than run past a phone's edge;
    segments grow with their text.
  - A `DropdownMenu` is at most the screen's width less its margins.
- 8e09a2d: Nothing runs past a 320px phone's edge.
  
  - `NumberField` can shrink: in a grid or a flex row its input held it at 345px.
  - `Quote`'s caption wraps: a logo beside the name takes the next line rather than running past the
    edge.
  - `Pricing`'s Yearly choice puts its tag under the word when there is no room beside it.

## 0.3.0

### Minor Changes

- fce2429: Wave 3: looks and ready-made sections for apps. Every default keeps today's look.
  
  - Cards: `Card` and `LinkCard` take `variant` (`outline`, `filled`, `raised`); new `CardHeader`,
    `CardFooter`, `StatCard`, `ProfileCard` (`stacked`, `row`), `SettingsCard` (with a `danger`
    tone) and `ListCard`.
  - Side menu: `AppShell collapsible` folds the menu to a strip of icons (a button from 1024px; always
    the strip from 768 to 1023px), with `defaultCollapsed`, `collapsed`, `onCollapsedChange` and
    `navVariant="inset"`. `SideNav` takes `header`, `footer` and their compact forms for the strip.
  - Pages: `PageHeader` (breadcrumbs, title, actions and sub-page tabs), `SettingsSection` and
    `SaveBar`.
  - Smaller looks: `Tabs variant="pills"`, `Table density="compact"`, `EmptyState size` (`compact`,
    `default`, `page`).
  - Fixed: a `SideNav` row with a badge is read "Orders 3", not "Orders3".

## 0.2.0

### Minor Changes

- a195b47: Wave 2: tools, inputs, a command palette, phone bars and page blocks. In `@emilirgi/ui`: `Kbd`,
  `ToggleButton`, `Toolbar` (with `ToolbarGroup`, `ToolbarSeparator`), `ComboBox`, `NumberField`,
  `Slider`, `RangeSlider`, `SegmentedControl`, `CommandPalette` with `CommandPaletteTrigger` (⌘K or
  Ctrl K), `BottomNav` and AppShell's `bottomNav` slot, `Stat`, `Meter`, `TagGroup` with `Tag`, and
  `TableFooter` for a totals row. In `@emilirgi/ui/site`: `ActionBar`, and blocks that go inside a
  `Section`: `FeatureGrid`, `LogoRow`, `Steps`, `Pricing`, `ComparisonTable`, `Quote`, `PeopleRow`,
  `PhotoPair`, `PhotoBand`, `AppFrame`, `Hours` (open now, in the venue's time zone) and `FAQ`.
  Closing's button gains `data-slot="closing-action"`; the README's content security policy section
  now lists every inline style, v1's hidden checkbox, radio and switch inputs included. Nothing is
  renamed or removed.

### Patch Changes

- e524992: Focus rings draw again. Under Tailwind v4, `outline-none` sets the outline style to `none` and
  `outline-2` keeps it, so the keyboard focus ring and the focused input's outline were invisible on
  every control. `focusRing` and `inputStyles` now set `outline-solid` with the ring.

## 0.1.0

### Minor Changes

- 0261649: First release: foundations, forms, overlays, navigation, feedback (with our own toast region) and data
  display on React Aria, plus page sections in `@emilirgi/ui/site`. Role-colour tokens for any brand in
  light and dark, a contrast checker (`ui-contrast`), and motion in one stylesheet with reduced-motion
  and `data-motion="off"` support.
- 433bf4e: App frame and things that open in place: `AppShell`, `AppHeader`, `SideNav` (on React Aria's
  NavigationTree), `NavMenu`, `Disclosure` and `DisclosureGroup`, `SkipLink`, `SearchField`,
  `DescriptionList`, `EmptyState`, and table rows that open a detail row (`Row detail` with `RowToggle`)
  or fold long text (`TruncatedCell`). In `@emilirgi/ui/site`: `SiteHeader` gets a `split` variant and
  words that open a panel of links, and the new `SiteFooter` (columns, dark, visit) is what `Closing`
  now uses. Nothing is renamed or removed.
