# The parts of @emilirgi/ui

Written by `npm run skill` from the published types: every part and function each entry exports,
with the first sentence of its doc comment. **(browser)** marks what runs in the browser: give
such a part a function (a render prop, a handler, a `format` function) only from a Client
Component, and call such a function only in the browser. Every prop is in the part’s `.d.ts`,
with a doc comment that gives its values and its default.

## `@emilirgi/ui`

### Foundations: layout, type, buttons, links

- `ArrowIcon`: The one arrow.
- `Button` **(browser)**: A button: React Aria's Button (press, keyboard and focus handled), in the package's look.
- `ButtonLink` **(browser)**: A link that looks like a button.
- `ButtonRow`: Buttons side by side; stacked full width on a phone.
- `Col`: A cell on the column lines.
- `Disclosure` **(browser)**: A section that opens and closes in place: a button inside a heading, and its panel.
- `DisclosureGroup` **(browser)**: An accordion: Disclosures that open one at a time (`allowsMultipleExpanded` lets several open).
- `Grid`: A 12-column grid row (`.grid-12`).
- `Heading`: A heading: `level` is its place in the outline (h1 to h6), `size` its look, so the two are picked apart.
- `IconButton` **(browser)**: A square button holding one icon.
- `IconTile`: A real logo in its own colours on a light tile, so every brand colour (and black marks) reads on either ground with no filter.
- `Kbd`: One key of a keyboard shortcut: `<Kbd>⌘</Kbd><Kbd>K</Kbd>`.
- `Label`: A 13px label at weight 500, in sentence case.
- `Mark`: A brand mark: a small rounded tile in the action colour with a letter or a drawing on it.
- `Photo`: A photograph: modern formats with a fallback, its size set so nothing shifts, lazy unless it is the first thing on screen.
- `SkipLink`: The first stop for the Tab key: a link past the header to the page's `<main>`.
- `Stack`: A flex column or row with even spacing.
- `Text`: Running text: lead, body (16/26) or small (14/20, meta only), in ink or muted.
- `TextLink` **(browser)**: The one link look: a quiet underline at rest; on hover a full one draws over it from the left.
- `ToggleButton` **(browser)**: A button that stays pressed until pressed again: bold, a filter, "show archived".
- `Toolbar` **(browser)**: A row of controls that the arrow keys move through (React Aria's toolbar).
- `ToolbarAction` **(browser)**: One control in a Toolbar: a button (text, or an icon with `label` as its name) or, with `isSelected`, a toggle.
- `ToolbarGroup` **(browser)**: Controls that belong together inside a Toolbar, named with `aria-label`.
- `ToolbarSeparator` **(browser)**: A 1px line between groups; it runs across the toolbar's direction.
- `VisuallyHidden`: Text only screen readers read.
- `Wrap`: The content column (`.wrap`): at most `--container` wide (1280px), the same side margin (`--gut`) everywhere, so every block starts and ends on the same two lines.

### Forms

- `Checkbox` **(browser)**: A checkbox and its label.
- `CheckboxGroup` **(browser)**: Checkboxes under one label; `value` is the list of chosen values.
- `ColorField` **(browser)**: A colour as a hex code, with a swatch of it before the text and optional preset swatches under it.
- `ComboBox` **(browser)**: A text field with a list of suggestions: type to filter (ignoring case and accents), arrow keys to move, Enter to pick, Escape to close.
- `ComboBoxItem` **(browser)**: An option in a ComboBox: the same row as SelectItem.
- `ComboBoxSection` **(browser)**: A titled group of options in a ComboBox.
- `FieldDescription` **(browser)**: Help under a field, linked to it by aria-describedby.
- `FieldError` **(browser)**: The field's error, shown only while it is invalid and linked to it for screen readers.
- `FieldLabel` **(browser)**: A field's visible label, tied to its control by the field around it.
- `FileUpload` **(browser)**: Files picked with a button or dropped on the field, checked against `accept`, `maxSize` and `maxFiles`, listed with their size and a Remove button.
- `Honeypot`: A field people never meet: visually hidden, hidden from screen readers, out of the Tab order and without autofill.
- `NumberField` **(browser)**: A number input between − and + buttons.
- `OneTimeCode` **(browser)**: A one-time code (ADR-022 §4): one input whose characters are drawn in boxes by CSS (account.css), so pasting, a phone's code from a message, password managers and screen readers work as for any field, before the script too.
- `PasswordField` **(browser)**: A password input (ADR-022 §5).
- `Radio` **(browser)**: One choice in a RadioGroup.
- `RadioGroup` **(browser)**: One choice from a few, all visible.
- `RangeSlider` **(browser)**: Picks a range, from and to, with two thumbs that can't cross.
- `SaveBar`: The bar that holds a form's unsaved changes: put it last in the page's content.
- `SearchField` **(browser)**: A search input: a search icon, and a clear button once there is text.
- `SegmentedControl` **(browser)**: A row of options where one is always chosen: a view (List or Board), a period (Monthly or Yearly).
- `Select` **(browser)**: A labelled dropdown that picks one option from a list.
- `SelectItem` **(browser)**: An option in a Select.
- `SelectSection` **(browser)**: A titled group of options.
- `SettingsSection`: One group of a settings page: its title and a line on it, then its fields.
- `Slider` **(browser)**: Picks one number on a track.
- `Switch` **(browser)**: An on/off setting that applies at once (no Save button).
- `TagInput` **(browser)**: Words as tags in one field: Enter or a comma adds what was typed, pasting "a, b, c" adds three, each tag's button removes it, and Backspace in the empty input steps back into the tags (Backspace or Delete there removes one).
- `TextArea` **(browser)**: A labelled multi-line input that the reader can make taller.
- `TextField` **(browser)**: A labelled text input with optional help and error text, all linked for screen readers.

### Dates and times

- `Calendar` **(browser)**: A month of days to pick from: arrow keys move between days, Page Up and Page Down between months.
- `DateField` **(browser)**: A date typed in segments (day, month, year), or stepped with the arrow keys.
- `DatePicker` **(browser)**: A date field with a calendar that opens from its button.
- `DateRangePicker` **(browser)**: Two date fields, first and last day, with a range calendar.
- `RangeCalendar` **(browser)**: Two presses pick a range: the first day, then the last.
- `TimeField` **(browser)**: A time of day typed in segments, or stepped with the arrow keys.
- `TimeSlots` **(browser)**: One day's times as buttons, one to choose, arrow keys between them (a radio group).

### Overlays

- `CommandPalette` **(browser)**: ⌘K: a modal with a search input over a list of pages and actions.
- `CommandPaletteTrigger` **(browser)**: The button that opens a CommandPalette, shaped like a search field with the shortcut on its right (⌘K on Apple devices, Ctrl K elsewhere).
- `Dialog` **(browser)**: A modal dialog over the page.
- `DialogFooter` **(browser)**: The dialog's buttons: the main action last, on the right; stacked with it on top on a phone.
- `DialogTrigger` **(browser)**: Wraps a trigger (a Button) and its Dialog or Drawer; opens on press.
- `Drawer` **(browser)**: A panel that slides in from an edge: filters, details, a form beside a list.
- `DropdownMenu` **(browser)**: A menu of actions that opens from a button.
- `HoverCard` **(browser)**: A card that shows more about its trigger: a person's details, a link's page.
- `HoverCardTrigger` **(browser)**: Wraps a link or button and its `HoverCard`.
- `MenuItem` **(browser)**: One action in a DropdownMenu: its label, an optional icon and shortcut, a check when the menu selects, a chevron when it opens a submenu.
- `MenuSection` **(browser)**: A group of items, with an optional title.
- `MenuSeparator` **(browser)**: A hairline between groups of a DropdownMenu's items.
- `MenuTrigger` **(browser)**: Wraps a trigger (a Button) and its DropdownMenu.
- `Popover` **(browser)**: A non-modal panel anchored to its trigger.
- `PopoverArrow` **(browser)**: The arrow from a popover to its trigger, turned to the side the popover opens on.
- `PopoverTrigger` **(browser)**: Wraps a trigger (a Button) and its Popover; opens on press.
- `Sheet` **(browser)**: A panel that comes in from an edge of the screen and can be swiped away: a phone's bottom panel of options, filters or details.
- `SheetTrigger` **(browser)**: Wraps a trigger (a Button) and its Sheet; opens on press.
- `SubmenuTrigger` **(browser)**: Wraps a MenuItem and the DropdownMenu it opens.
- `Tooltip` **(browser)**: A short label shown on hover or keyboard focus.
- `TooltipTrigger` **(browser)**: Wraps the trigger and its Tooltip.

### Navigation

- `AppHeader` **(browser)**: The top bar of an app: the brand on the left, the search, the actions on the right; 64px, opaque, one hairline under it, sticky.
- `AppShell` **(browser)**: The frame of an app: the header across the top, the sidebar on the left (sticky, scrolling on its own), the page beside it.
- `AppShellContext` **(browser)**: Provided by AppShell; AppHeader shows its menu button and SideNav closes the drawer through it.
- `BottomNav` **(browser)**: The tab bar at the bottom of a phone screen in an app: three to five pages, each an icon over its name, the current one in the action colour.
- `Breadcrumb` **(browser)**: One step.
- `Breadcrumbs` **(browser)**: Where this page sits: a trail of links ending at the current page.
- `InspectorButton` **(browser)**: Opens and closes AppShell's inspector from anywhere inside the shell (a header, a toolbar, a row).
- `NavMenu` **(browser)**: A nav word that opens a panel of links: the WAI-ARIA disclosure navigation pattern, not a menu.
- `NavMenuGroup` **(browser)**: A row of NavMenus of which only one is open at a time.
- `PageHeader` **(browser)**: The top of a page in an app: breadcrumbs, the title and a line on it, the page's actions, and links to its sub-pages as tabs.
- `Pagination` **(browser)**: Pages of a long list, as links or buttons.
- `ProgressList` **(browser)**: Where a process stands, read-only: an order, an application.
- `ProgressListItem` **(browser)**: One step of a ProgressList.
- `SideNav` **(browser)**: An app's sidebar, on React Aria's NavigationTree: links, groups that open and close, and quiet section headings.
- `Tab` **(browser)**: One tab in a TabList.
- `TabList` **(browser)**: The row of a Tabs' tabs (a column when vertical), drawn in the Tabs' `variant`.
- `TabPanel` **(browser)**: What shows while the Tab with the same `id` is selected.
- `Tabs` **(browser)**: Views of one thing, one at a time.
- `Wizard` **(browser)**: Steps of one task, one panel at a time.
- `WizardButtons` **(browser)**: Previous and Next under the panels.
- `WizardPanel` **(browser)**: One step's content.
- `WizardPanels` **(browser)**: The panels, one per step.
- `WizardStep` **(browser)**: One step: its number, or a check once done, and its title.
- `WizardStepList` **(browser)**: The steps, in a row from 768px.

### Feedback

- `Alert`: A message in the page: a notice, a warning, the result of a form.
- `EmptyState`: What a list, table or page shows when it has nothing yet.
- `Meter` **(browser)**: How full something is: storage, a quota, seats taken.
- `ProgressBar` **(browser)**: How far a task has got.
- `Skeleton`: A grey block standing in for content that is loading.
- `SkeletonText`: Lines of text loading: the last one shorter.
- `Spinner`: A turning ring for a wait under a few seconds.
- `ToastRegion` **(browser)**: Where toasts appear.

### Data display

- `Avatar` **(browser)**: A person's picture, or their initials when there is none or it fails to load.
- `AvatarGroup` **(browser)**: Avatars overlapping in a row; `max` shows the rest as a count.
- `Badge`: A short label: a status, a count, a category.
- `Card`: A box on the surface colour.
- `CardFooter`: A card's foot: a line above it that runs edge to edge, then its links or buttons in a row.
- `CardHeader`: A card's title, an optional description and an action on the right.
- `Cell` **(browser)**: One cell of a Row.
- `Column` **(browser)**: A Table's column header.
- `DataTable` **(browser)**: Records in a table that sorts and searches by itself (or leaves both to the app), selects, resizes its columns, scrolls long lists in a box and loads more as it goes.
- `DescriptionList`: Labels and their values: a plan, a billing address, an order's facts.
- `LinkCard` **(browser)**: A card that is one link: it lifts 2px on hover and a photo inside zooms (motion.css).
- `ListCard`: A short list in a card: a title, a few rows and "See all".
- `ListView` **(browser)**: A list of records in a bordered box: a title, a line under it, something at each end.
- `ListViewItem` **(browser)**: One row of a ListView.
- `ProfileCard`: A person: picture, name, role, a few lines and actions.
- `Row` **(browser)**: One record in a Table: its Cells, in the columns' order.
- `RowToggle` **(browser)**: The button that opens its row's detail.
- `SettingsCard`: One setting: its title and description, with its control on the right.
- `Stat`: A figure with its label and how it changed.
- `StatCard`: A Stat in a card, with an optional icon and a link at its foot.
- `Table` **(browser)**: A table of records.
- `TableBody` **(browser)**: A Table's rows: Rows as children, or `items` with a function that makes each Row.
- `TableFooter` **(browser)**: Rows under the body, usually one with the totals: a line above, medium weight, even digits.
- `TableHeader` **(browser)**: A Table's header row: its Columns, as children or from `columns`.
- `Tag` **(browser)**: One tag.
- `TagGroup` **(browser)**: A wrapping row of tags under a label: filters, labels on a record.
- `Tree` **(browser)**: Nested rows that open and close: folders, categories, an outline.
- `TreeItem` **(browser)**: One row of a Tree, holding its own rows.
- `TruncatedCell` **(browser)**: A cell whose long text is cut to a few lines.

### Accounts

- `AuthLayout`: The frame for every sign-in screen (ADR-022): the brand, the title, the form and a footer line.
- `AvatarField` **(browser)**: A profile photo inside the app's form (ADR-022): the photo now, a native file field posting with the form (it works before the script and says which file was chosen), and "Remove photo".
- `ConfirmDelete`: Delete an account, a workspace or anything the app names (ADR-022 §6): a button opens a panel saying what will be lost; with `word`, the browser posts only once it is typed, before the script too.
- `ForgotPasswordForm` **(browser)**: Ask for a password reset (ADR-022): posts `email`.
- `InviteForm` **(browser)**: Invite people (ADR-022 §9): posts `emails` (one field, addresses separated by commas, checked by the browser as `type="email" multiple`) and `role`.
- `InviteList`: Invites not yet taken up (ADR-022 §9): the address, the role, when it was sent (or "Expired"), and Resend and Revoke, each row a small form that works before the script.
- `InvoiceList`: Invoices as a table (ADR-022 §8): date, number, amount, a status badge with a word, and a link to the app's invoice.
- `MemberList` **(browser)**: The people in a team (ADR-022 §9): avatar, name, email and role.
- `OnboardingChecklist`: The first steps in an app (ADR-022): how many are done, with a bar, and each step with a done mark or an open circle, its words and, while open, its link.
- `PasswordChangeForm` **(browser)**: Change the password (ADR-022): posts `currentPassword` and `newPassword`, with a hidden `username` when `email` is given.
- `PaymentMethod`: The card on file, as text (ADR-022 §8): "Visa ending 4242, expires 04/28" and the app's Update link.
- `PlanCard`: The plan in use (ADR-022): its name, price, a status badge with a word (never colour alone), what it includes and the app's links.
- `PlanPicker`: Choose a plan (ADR-022 §7): native radio cards (`plan`) and, with `intervals`, a switch above (`interval`) that shows each plan's price for it in CSS (account.css), so it works the same before the script.
- `RecoveryCodes` **(browser)**: Recovery codes (ADR-022): the app's codes in a monospace grid, and once the page runs, Copy all and Download (a `.txt` made in the browser; nothing is sent).
- `ResetPasswordForm` **(browser)**: Choose a new password from a reset link (ADR-022): posts `password`.
- `SessionList`: Where the account is signed in (ADR-022): each device, its place, "This device" or when it was last active, and a Sign out button for the others; then "Sign out of all other devices".
- `SignInForm` **(browser)**: Sign in (ADR-022): posts `email`, `password` and, when asked, `remember`.
- `SignUpForm` **(browser)**: Create an account (ADR-022): posts `name` (when asked), `email`, `password` and `terms` (when given).
- `UsageMeters`: What the plan allows and how much is used (ADR-022): a Meter each, "7.2 of 10 GB" in words beside the colour, and when it resets.
- `VerifyCodeForm` **(browser)**: Check a code from an email or a message (ADR-022): posts `code` with `intent=verify`; "Send a new code" posts `intent=resend` without asking for the code.

### Helpers from React Aria

- `RouterProvider`: A RouterProvider accepts a `navigate` function from a framework or client side router, and provides it to all nested React Aria links to enable client side navigation.

### Functions and values

- `acceptsFile`: Whether a file matches `accept` the way a file input's `accept` does.
- `badgeVariants`: The badge look as classes, for an element that is not a Badge (a link): `badgeVariants({ tone: 'success' })`.
- `buttonProps`: The button look as props to spread on any element: `<Link {...buttonProps({ variant: 'secondary' })} />`.
- `buttonVariants`: The button look as classes, shared by Button, ButtonLink and anything else that should look like a button: `buttonVariants({ variant: 'secondary' })`.
- `checkFiles`: Sorts newly picked files into kept and refused: the wrong type, too large, past `maxFiles`, or one already kept.
- `cleanCode`: A code as the app wants it: spaces and dashes dropped (anything but digits for `numeric`), letters upper-cased for `text`, cut to `length`.
- `cn`: Joins class names; the last utility of a group wins (`cn('text-body', big && 'text-h2')`).
- `composeClass`: Merges a component's own classes with the consumer's `className`, which wins.
- `escapePattern`: A word as a form field's `pattern`, so the browser posts the field only when it holds exactly that word (ADR-022 §6).
- `fieldStyles`: The column every field stands in: label, control, help, error.
- `focusRing`: The one focus ring: React Aria's data-focus-visible, or :focus-visible on a plain element (the `focus-ring:` variant in tokens.css covers both).
- `formatFileSize`: "3 bytes", "12 kB", "2.4 MB" in the reader's locale (1 kB = 1,000 bytes, as the operating systems show).
- `iconButtonVariants`: The icon button look as classes: `iconButtonVariants({ variant: 'ghost', size: 'sm' })`.
- `initials`: "Ines Varga" → "IV": the first letters of the first and last words.
- `inputStyles`: Text inputs and select triggers.
- `listItemStyles`: A row in a list or menu: the focused row is tinted, the selected one bold.
- `moveTreeItems`: Applies a move to a tree of `{ id, children }` nodes and returns a new tree; untouched branches keep their objects.
- `normalizeHex`: "1f6feb", "#1F6FEB" or "#1f6" as "#1f6feb"; anything else as null.
- `pageRange`: The page numbers to show: first, last, the current one and its siblings; gaps become "…".
- `reorderItems`: Applies a reorder to a flat list and returns a new array; the moved items keep their order.
- `ruleMet`: Whether `value` meets the rule.
- `rulesMinLength`: The longest `minLength` among the rules, for the input's own `minLength`.
- `surfaceStyles`: The one floating surface: popovers, menus, a select's list.
- `toast` **(browser)**: Shows a toast on the default queue: `toast('Saved')` or `toast({ title, description, tone, action })`.
- `ToastQueue` **(browser)**: A store of toasts.
- `toasts` **(browser)**: The default queue, read by a ToastRegion without a `queue` prop.
- `unmetRules`: The rules `value` does not meet yet: on the app's server, a password is good when this is empty.

## `@emilirgi/ui/site`

### Forms

- `Honeypot`: A field people never meet: visually hidden, hidden from screen readers, out of the Tab order and without autofill.

### Page sections and site parts

- `ActionBand`: A call to action in the middle of a page: a rounded panel on the columns with a title, a line and one or two buttons, the buttons on the right from 1024px.
- `ActionBar` **(browser)**: The page's main action, kept at the bottom of a phone screen (under 768px) while its own buttons are scrolled away.
- `AddToCalendar`: "Add to calendar": a native `<details>` that opens four links in the page's flow, nothing floating and nothing to close.
- `AnnouncementBar`: One line above the site's header (needs site.css), 40px tall (44 on touch screens) and fixed with it: the header, the hero and anchor jumps move down by its height while it is on the page.
- `AppFrame`: A browser window (or with `device="phone"`, a phone) around a product screen: a bar with three dots and the address, a line under it.
- `ArticleHeader`: The first screen of a blog post (needs site.css): the tag, the title, a lead and the byline on eight columns, then the cover across the wrap, cut by the screen's bottom edge.
- `BeforeAfter` **(browser)**: Two photos split by a divider: the before photo left of it, the after photo right.
- `Booking` **(browser)**: A booking section: a calendar of the days with free times, the chosen day's times, then name, email, an optional note and your own fields, and Book.
- `Callout`: A note set apart in a doc or a help article: a tip, a warning, something important.
- `Cart` **(browser)**: A cart as one form: a line per product with its photo, name, options, price, quantity, Remove and total, then "Update cart"; your OrderSummary beside it.
- `CartLink`: A cart icon link with the number of items, named "Cart, 2 items".
- `CaseHeader`: The first screen of a case study (needs site.css): the client and the title on seven columns, the facts on the last four, the results in a row under them, then the cover across the wrap, cut by the screen's bottom edge.
- `CentredHero`: The first screen, alone (needs site.css), its words centred.
- `Changelog`: A product's release notes: one entry per release, newest first, each with its version, date and changes grouped under Added, Changed, Fixed, Removed and Security.
- `Closing`: The page's last screen (needs site.css): the close with its button, then the directory (brand and link columns) and the legal row, every block on the twelve columns.
- `CodeBlock` **(browser)**: A block of code with its file name, language and a Copy button.
- `ComparisonTable`: Plans against features in a real table: plans as column headers, features as row headers, a group's title as a row across.
- `ContactDetails`: The ways to reach a company, ruled by hairlines: each way's label and value, the value a link when it has one.
- `ContactForm` **(browser)**: A contact form: name, email and message, posted to your URL or server function.
- `CookieBar`: A cookie notice with Accept and Reject of the same look.
- `CookieSettings`: The cookie settings page's form: each kind of cookie with what it does, a switch for each optional kind, and Save choices, Accept all and Reject all.
- `DocsLayout`: A documentation site's page: the docs navigation, the page, and an OnThisPage beside it.
- `EventCalendar` **(browser)**: A month of events: each day with events carries a dot, and picking a day lists its events under the grid as EventList rows.
- `EventHeader`: One event's first screen (needs site.css): the title, a lead, the date and time on the venue's clock (a note for visitors on another, after the page's script runs), the place and status, the main button and Add to calendar; then an optional cover cut by the screen's edge.
- `EventList`: Coming events as ruled rows: a date tile, the title, the time and place, a status, a price and an action.
- `FAQ`: Questions with every answer showing (people scan and search the page), ruled by hairlines: each question beside its answer, or the items two across.
- `FeatureGrid`: Cards that say what the product does: a title, a line, and an icon or a picture.
- `FeatureRows`: Rows of a picture beside a few words, the picture switching sides each row, from 1024px; below, every row stacks with its words first.
- `FigureBand`: Three or four figures set large with what they count, on the page's columns between hairlines; two across on phones.
- `Gallery` **(browser)**: Photographs in a grid or a mosaic.
- `Helpful` **(browser)**: "Was this helpful?" with Yes and No, at the end of an article.
- `HelpHome`: A help centre's first screen: the title and search, the topics as linked cards, the most read articles, and a way to reach a person.
- `Hours` **(browser)**: Opening hours for the week, Monday first, with a line that says whether the venue is open now and until when.
- `LanguageSwitch` **(browser)**: Links to this page in the site's other languages, each named in its own language.
- `Locations` **(browser)**: A list of places: each with its photo, name, street and district, today's hours, "Open now" worked out in the place's own zone, and a link for directions to the app's map address.
- `LogoRow`: Customers' logos in equal cells: a row of boxes, or a wall split by hairlines.
- `MediaCard`: A linked card: a photograph in its frame, then the title and one line.
- `NotFound`: The page for an address that leads nowhere: one screen under the header, the words on seven columns, a few useful links beside them.
- `OnThisPage` **(browser)**: Links to the headings of a long page.
- `OpenRoles`: A careers page's open jobs, by team: the team's name and how many roles it has, then a ruled row per role, its title a link covering the row, the place and kind of work, and an arrow.
- `OrderSummary`: An order's totals as the app works them out: its rows, the total, a note, a code field and the way to checkout.
- `PageTop`: The top of a page without a hero: clear of the fixed header with the hero's top room (`--nav`, `--announce`, `--hgap`), the breadcrumb trail, then `children`, on the content column.
- `PeopleRow`: The team: portraits with a name and role under each.
- `PhotoBand`: One photograph edge to edge across the screen, on both sides: 21:9 from 1024px, 16:9 from 640px, 4:5 on a phone.
- `PhotoHero`: The first screen, alone (needs site.css): the photograph full-bleed behind the header and the words in a solid box on half the columns, on the calm side.
- `PhotoPair`: Two photographs side by side from 640px, the same height; stacked below.
- `PostList`: A blog's index: cards with a photograph, or ruled rows by date.
- `PostPager`: The previous and next post at the end of a post, or the pages of a doc.
- `Price`: A price, and the old one struck through after it when reduced.
- `PriceList`: A café's menu or a salon's price list: sections, each a list of names and prices, with a description, a note and marks such as vegan or gluten-free.
- `Pricing`: Plans side by side from 1024px, equal heights, their buttons lined up at the foot; stacked in the same order below.
- `ProductCard`: One product in a grid: its photo, name, price, rating and colours.
- `ProductGrid`: A shop's products: two across on phones, three from 768px, four from 1280px.
- `ProductHeader` **(browser)**: One product's first screen: its photos, name, rating and price, its options and Add to cart.
- `ProjectGrid`: A portfolio's work: cards two across from 768px, each its photograph, the client, the title and the kinds of work.
- `Prose`: Styles the plain HTML of an article or a long page: headings, paragraphs, links, lists, quotes, code, tables, pictures (needs site.css).
- `Quote`: One customer's words, set large, with their name and role, and a figure beside them when there is a real one.
- `QuoteRow`: Two or three customers' words as cards in a row (stacked under 1024px; two side by side from 640px), each with the person's name and role and their portrait or company logo.
- `Rating`: A review score with what it rests on: "4.6 out of 5 from 128 reviews on Google".
- `RatingInput` **(browser)**: Five stars that are a radio group, for a review form: "1 star" to "5 stars", the arrow keys move and choose, the value posts as `rating` and works before the page's script runs.
- `RuledList`: Rows, each closed by one hairline (none above the first).
- `RuledRow`: One row of a RuledList, closed by a hairline; `density` sets its padding.
- `Schedule`: A programme by day.
- `ScrollRow` **(browser)**: A row you scroll yourself: photos or cards side by side, with snap points, by touch, the wheel or the keyboard (the row takes focus).
- `SearchResults`: The search page's results: the count, then each hit as a link with where it is and a sentence around the match, the query's words marked.
- `SearchTrigger` **(browser)**: A header's search button, with its shortcut shown (⌘K on Apple devices, Ctrl K elsewhere).
- `Section`: A page section (needs site.css): one or two screens tall, its heading at the same height on every screen, one `.wrap` inside so every block shares the same two edges.
- `SectionFill`: The block that takes the height the screen leaves under the heading (a list that runs to the foot).
- `SectionGroup`: One screen's part of a split Section: a column that can hand its leftover height to a SectionFill.
- `SectionHead`: The head of a section: the heading first on the left edge, a line under it, then one fixed gap.
- `Share` **(browser)**: Sharing a page: the app's plain links (email, the networks), then, once the page runs, Copy link (announced) and Share… where the browser has a share sheet.
- `SignupForm` **(browser)**: An email field and its button in one row (stacked under 640px), for a hero's actions, a Closing's aside or a band.
- `SiteFooter`: The page's directory (needs site.css): the brand and link columns on the twelve columns, and the legal row.
- `SiteHeader` **(browser)**: The fixed header (needs site.css): the brand on the left edge, the words in the centre (or right after the brand), the main action on the right edge, one hairline under it.
- `SiteSearch` **(browser)**: A site's search box: a GET form to the app's search page, working before the script runs.
- `SplitHero`: The first screen, alone (needs site.css): the words on one half of the columns, the picture on the other, filling the screen under the header.
- `StatusBoard`: A service's status page: a summary from the worst status, the systems (grouped or not) each with an icon and a word, and the incidents with their updates.
- `Steps`: How it works, in order: each step's number set large, a title, a line, and an optional picture.
- `TagFilter` **(browser)**: Links to the filtered pages of a list (work by kind, posts by topic): "All" first, then each tag.
- `ThemeSwitch` **(browser)**: System, Light and Dark: three buttons, the current one pressed.
- `TimelineList`: Dated rows: when on the left, what happened on the right.
- `VideoFrame` **(browser)**: A video in a frame: its poster with a play button, and nothing loaded until the button is pressed; then the browser's own controls.
- `ZoneNote` **(browser)**: "Times are Tallinn time", for a visitor whose clock differs from the venue's.

### Functions and values

- `applyTheme`: Shows `theme` on the page: `data-theme` on `<html>`, or on `el`.
- `articleData`: An article or blog post.
- `breadcrumbData`: The trail to this page; the last crumb (this page) may have no URL.
- `eventData`: A class, concert or talk.
- `faqData`: Questions and their answers as plain text (or simple HTML the app trusts), as FAQ shows them.
- `googleCalendarUrl`: A Google Calendar page that opens with the event filled in.
- `icsDataUrl`: The file as a link that needs no server: data:text/calendar.
- `icsFileName`: A file name from the title: 'spring-market.ics'.
- `jsonLd`: The text for a `<script type="application/ld+json">`.
- `localBusinessData`: A place people come to: a café, a shop, a studio.
- `openingHoursData`: Hours' `Week` as schema.org opening hours: days that share the same times share one entry.
- `organizationData`: The company or club behind the site.
- `outlookComUrl`: An Outlook.com page that opens with the event filled in.
- `productData`: A product with its offer and rating.
- `shareLinks`: One link per network, in a fixed order: email, LinkedIn, X, Bluesky, Facebook, WhatsApp.
- `toIcs`: One event as an iCalendar file (RFC 5545): times in UTC, an all-day event by date, text escaped and long lines folded, CRLF line ends.

## `@emilirgi/ui/charts`

### Charts

- `AreaChart`: Areas over x: one wash under a line, several see-through, stacked, or each x to 100%.
- `BarChart`: Bars over categories: one series or many, grouped, stacked, 100% or diverging, vertical or horizontal (`orientation`).
- `BoxPlot`: How values spread in each category: quartiles as a box, the median as a line, whiskers to the last value within 1.5 × IQR and outliers as rings.
- `BulletChart`: Measures against targets, one row each: a thin bar over grey ranges (poor, fair, good) and a target tick.
- `CalendarHeatmap`: Days in week columns, the week starting as the locale starts it, months named, each day coloured by its value in the chart's time zone.
- `Chart` **(browser)**: The chart frame: scales from the data, axes, legend, readout, keys and the table view, with its layers inside.
- `DonutChart`: A pie with a hole: the parts' sum can sit in the middle (`total`).
- `DumbbellChart`: Change per row: two dots joined by a line, before and after.
- `FunnelChart`: Stages in order as bars from the widest, in one hue stepping lighter, each with its count and its share of the stage before.
- `Heatmap`: Rows by columns of cells coloured by value: the sequential ramp, or the diverging pair around `midpoint`, with a scale legend.
- `Histogram`: How one measure spreads: its values counted into bins of a nice width (or `bins` / `binWidth`), as counts or `share`s, with up to three groups overlaid.
- `LineChart`: Lines over x (time, numbers or categories): straight, smooth or step, named at their ends when they sit apart.
- `PieChart`: Parts of one whole: up to six slices and "Other", largest first from 12 o'clock, each labelled with its share.
- `ScatterChart`: Two measures per row, one across and one up.
- `SegmentedBar`: One whole split into its parts: largest first, up to 6 and "Other".
- `SmallMultiples`: One small chart a group, in a grid that wraps with the width, all on one y scale (or `independent`), the legend once above.
- `Sparkline`: A small line with its last value marked, no axes: a trend in a stat card or a table cell.
- `StripPlot`: Every value as a dot in its category's column, spread sideways without randomness.
- `WaterfallChart`: How a total is built: rises and falls float from the running total (the diverging pair), joined by thin lines; `total` rows and `end` stand on zero in grey.

### Layers for `Chart`

- `Arcs` **(browser)**: Parts of a whole as slices, largest first clockwise from 12 o'clock, each labelled with its share.
- `Area` **(browser)**: Areas under lines: one or more see-through washes from zero, or stacked (to 100% with `stack="percent"`), each with a 2px line along its edge.
- `Band` **(browser)**: A shaded band: a range around a line (`low` and `high` as fields), a target range across the plot (`low` and `high` as numbers), or a period along x (`from` and `to`).
- `Bars` **(browser)**: Bars over the chart's categories: grouped, stacked, 100% or diverging; vertical or horizontal (the chart's `orientation`).
- `Bins` **(browser)**: Counts of a measure in bins of equal width: bars side by side, or up to three groups as outlines.
- `Boxes` **(browser)**: One box a category: the middle half of its values, the median, whiskers to 1.5 × IQR, outliers as rings.
- `Bullet` **(browser)**: Bullet rows: a measure as a thin bar over up to three grey ranges (poor, fair, good), with a target tick.
- `Cells` **(browser)**: A heatmap's cells: rows (`y`) by the chart's columns (`x`), each coloured by `value`.
- `Days` **(browser)**: A calendar's days: a column a week, a row a weekday, as the locale orders them.
- `Dumbbell` **(browser)**: Two dots a row joined by a line: before and after, in two shades of one hue.
- `Line` **(browser)**: Lines through each series' values: 2px, round joins, in the stretched plot so the stroke stays 2px.
- `Points` **(browser)**: Points placed by two numbers; with `size`, bubbles; with `trend`, a least-squares line a group.
- `ReferenceLine` **(browser)**: A dashed line at a value or an x, with its name beside it.
- `Stages` **(browser)**: A funnel's stages as bars from the widest, each with its count and its share of the stage before.
- `Steps` **(browser)**: A waterfall: each change floats from the running total, joined by thin lines; totals stand on zero.
- `Strip` **(browser)**: Every value as a dot along one axis, a column per category, spread sideways so none hide another.

### Functions and values

- `chartLabels`: The charts' English words, exported as `chartLabels`.
- `useRollingData` **(browser)**: A moving window over rows the app pushes from its own source (a socket, polling): keeps the last `keep` rows, or the last `span` ms by `x`.

## `@emilirgi/ui/react-hook-form`

### React Hook Form fields

- `FormCheckbox` **(browser)**: Checkbox as a React Hook Form field: true or false.
- `FormCheckboxGroup` **(browser)**: CheckboxGroup as a React Hook Form field: the chosen values, a string[].
- `FormColorField` **(browser)**: ColorField as a React Hook Form field: `#rrggbb`, or '' for none.
- `FormComboBox` **(browser)**: ComboBox as a React Hook Form field: the chosen option's id, or null.
- `FormField` **(browser)**: Any part as a React Hook Form field.
- `FormFileUpload` **(browser)**: FileUpload as a React Hook Form field: the kept files, a File[].
- `FormNumberField` **(browser)**: NumberField as a React Hook Form field: a number, or null while empty.
- `FormRadioGroup` **(browser)**: RadioGroup as a React Hook Form field: the chosen value, or null.
- `FormSelect` **(browser)**: Select as a React Hook Form field: the chosen option's id, or null.
- `FormSwitch` **(browser)**: Switch as a React Hook Form field: true or false.
- `FormTagInput` **(browser)**: TagInput as a React Hook Form field: the tags, a string[].
- `FormTextArea` **(browser)**: TextArea as a React Hook Form field: a string.
- `FormTextField` **(browser)**: TextField as a React Hook Form field: a string.
