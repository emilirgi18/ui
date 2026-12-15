# @emilirgi/ui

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
