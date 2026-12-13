# @emilirgi/ui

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
