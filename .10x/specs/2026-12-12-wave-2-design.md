# Wave 2: phone bars, page blocks, form inputs and app tools — design spec

**Date:** 2026-12-12 · **Status:** Approved by the owner 2026-12-12
**Feature slug:** `wave-2` · **Follows:** `2026-12-12-wave-1-design.md` · **Release:** 0.2.0

## 1. Purpose

After wave 1 an app has its frame and a site has its header, footer and the `Section` frame, but a
page still has to build every block inside a section by hand, nothing sits at the bottom of a
phone screen, and the forms stop at text, choices and switches. Wave 2 adds:
- **Phone bars:** an action bar for sites and a bottom navigation bar for apps.
- **Page blocks** that go inside a `Section`: features, logos, steps, pricing, a quote, people,
  photographs, a product frame, opening hours and questions.
- **Form inputs:** a combo box, a number field, sliders, toggle buttons and a segmented control.
- **App tools:** a command palette, a toolbar, keyboard keys, figures, a meter, removable tags and a
  table totals row.

## 2. Decisions from brainstorming (2026-12-12)

"Owner" marks the owner's answers; "proposed" marks defaults for the owner to confirm in review.

| Question | Answer |
|---|---|
| What goes in wave 2 | All of it: the 14 parts proposed for wave 2 (ActionBar among them), plus BottomNav and the 12 page blocks pulled forward from wave 3. 27 parts (owner) |
| "Section component" | `Section` already exists: the frame (screens, edges, ground). Wave 2 adds **blocks** that go inside a Section, under its `SectionHead`. A block renders no `<section>` and no h2, so the page keeps its ids, headings and screen heights (proposed) |
| "Phone menu bar" | Two bars at the bottom of a phone screen: `ActionBar` on sites (one or two actions) and `BottomNav` in apps (3 to 5 pages). SiteHeader's full-screen sheet stays the menu on sites (owner asked; split proposed) |
| Where the bars show | Under 768px. Tablets keep the header's menu button and drawer (proposed) |
| FAQ | Every answer shown. No accordion on a marketing page: people scan and search with Ctrl+F. `Disclosure` stays available for folding (proposed) |
| Testimonials | One `Quote` with a real person and, if there is one, a real figure. No walls, star ratings or rotation (proposed) |
| Gallery | `PhotoPair` and `PhotoBand`. No carousel or lightbox (proposed) |
| Picking several values | Not in wave 2: that is the TagInput in wave 3. `TagGroup` shows and removes chosen filters (proposed) |
| SegmentedControl or Tabs | `SegmentedControl` changes a view or setting in place; `Tabs` switch between panels (proposed) |
| CommandPalette's input | Its own input, not `SearchField`, so `overlays` never imports `forms` (proposed) |
| Pricing periods | No monthly/yearly switch inside `Pricing`; a page swaps its plans with a `SegmentedControl` (proposed) |
| Opening hours | Worked out in the venue's time zone, after the page loads, so a cached page never shows a stale "Open now" (proposed) |

## 3. Components

Set: **app** is `@emilirgi/ui`, **site** is `@emilirgi/ui/site`. "Server-safe" means no
`"use client"`: it renders in a Server Component.

| # | Component | Folder | Set | Built on | Server-safe |
|---|---|---|---|---|---|
| 1 | `ActionBar` | site | site | ButtonLink, IntersectionObserver | no |
| 2 | `BottomNav` (and `AppShell`'s `bottomNav` slot) | navigation | app | RAC `Link`, AppShellContext | no |
| 3 | `Toolbar`, `ToolbarGroup`, `ToolbarSeparator` | foundations | app | RAC `Toolbar`, `Group`, `Separator` | no |
| 4 | `ToggleButton` | foundations | app | RAC `ToggleButton`, buttonStyles | no |
| 5 | `SegmentedControl` | forms | app | RAC `ToggleButtonGroup`, `SelectionIndicator` | no |
| 6 | `Kbd` | foundations | app | `<kbd>` | yes |
| 7 | `CommandPalette`, `CommandPaletteTrigger` | overlays | app | RAC `Autocomplete`, `Menu`, Dialog's modal | no |
| 8 | `ComboBox`, `ComboBoxItem`, `ComboBoxSection` | forms | app | RAC `ComboBox`, Popover, Field parts | no |
| 9 | `NumberField` | forms | app | RAC `NumberField`, Field parts | no |
| 10 | `Slider` | forms | app | RAC `Slider` | no |
| 11 | `RangeSlider` | forms | app | RAC `Slider` (two thumbs) | no |
| 12 | `Stat` | data | app | Label, Text | yes |
| 13 | `Meter` | feedback | app | RAC `Meter` | no |
| 14 | `TagGroup`, `Tag` | data | app | RAC `TagGroup`, `TagList`, `Tag` | no |
| 15 | `TableFooter` (a totals row) | data | app | RAC `TableFooter` | no |
| 16 | `FeatureGrid` | site | site | Grid, IconTile, LinkCard | yes |
| 17 | `LogoRow` | site | site | Grid | yes |
| 18 | `Steps` | site | site | `<ol>` | yes |
| 19 | `Pricing` | site | site | Card, ButtonLink | yes |
| 20 | `ComparisonTable` | site | site | `<table>` | yes |
| 21 | `Quote` | site | site | `<figure>`, Photo | yes |
| 22 | `PeopleRow` | site | site | Grid, Photo | yes |
| 23 | `PhotoPair` | site | site | Grid, Photo | yes |
| 24 | `PhotoBand` | site | site | Photo | yes |
| 25 | `AppFrame` | site | site | `<figure>` | yes |
| 26 | `Hours` | site | site | `<table>`, Intl | no |
| 27 | `FAQ` | site | site | Heading, Text | yes |

### 3.1 ActionBar
```tsx
<ActionBar watch="#hero-action, #closing-action" label="Quick actions">
  <ButtonLink href="/book">Book a table</ButtonLink>
  <ButtonLink href="https://maps.example/…" variant="secondary">Get directions</ButtonLink>
</ActionBar>
```
- One or two actions, fixed to the bottom of the screen under 768px; nothing from 768px up. Two
  actions share the width, the first one primary.
- `watch` is a selector for the same action elsewhere on the page (the hero's button, the
  closing's). The bar shows once none of them is on screen and hides while one is. Without
  `watch` it always shows on phones.
- Opaque ground, a 1px line above, padding that clears the iPhone home bar
  (`env(safe-area-inset-bottom)`). It slides up in 200ms; under reduced motion it just appears.
- While hidden it is `inert`: no focus, not read out.
- A region named by `label` (default "Quick actions").
- Renders a spacer of its own height where it is placed (at the end of the page), so the last
  lines of the footer scroll clear of it.
- Sits under SiteHeader's open sheet.

### 3.2 BottomNav, and AppShell's slot
```tsx
<AppShell
  header={<AppHeader … />}
  nav={<SideNav … />}
  bottomNav={
    <BottomNav
      currentHref={pathname}
      more="Menu"
      items={[
        { id: 'home', label: 'Home', href: '/', icon: <HomeIcon /> },
        { id: 'orders', label: 'Orders', href: '/orders', icon: <BoxIcon />, badge: 3 },
        { id: 'invoices', label: 'Invoices', href: '/invoices', icon: <FileIcon /> },
      ]}
    />
  }
>
```
- 3 to 5 slots, fixed to the bottom under 768px. Each is an icon over a short label (labels always
  show). 64px tall plus the home-bar inset. Opaque, a 1px line above. Never hides on scroll.
- The current item has `aria-current="page"` and shows in `action`. The current item is the one
  whose `href` is the longest match for `currentHref` by path segment, so `/orders/123` marks
  Orders.
- `badge` is a count, read as "{count} new" (a prop).
- `more` adds a last slot: a button that opens AppShell's drawer with the full SideNav. It reads
  AppShellContext, as AppHeader's menu button does. Only inside AppShell.
- A `<nav>` named by `label` (default "Main pages"). Links go through `RouterProvider`.
- `AppShell` takes `bottomNav`. Under 768px it pads `main` by the bar's height.

### 3.3 Toolbar
```tsx
<Toolbar aria-label="Formatting">
  <ToolbarGroup aria-label="Style">
    <ToggleButton label="Bold" icon={<BoldIcon />} />
    <ToggleButton label="Italic" icon={<ItalicIcon />} />
  </ToolbarGroup>
  <ToolbarSeparator />
  <Button variant="quiet">Insert link</Button>
</Toolbar>
```
- React Aria's toolbar: arrow keys move between its controls.
- `orientation` horizontal (default) or vertical. Groups are separated by a 1px line.
- When it is wider than its box it wraps onto a second line. No overflow menu in wave 2.

### 3.4 ToggleButton
- A button that stays pressed: `isSelected`, `defaultSelected`, `onChange`, `aria-pressed` (React
  Aria).
- Button's `variant` (secondary or quiet) and `size`. Selected looks pressed and filled, from
  existing colour roles.
- Icon only with `label` and `icon` (the label is required then, as for IconButton); or text.

### 3.5 SegmentedControl
```tsx
<SegmentedControl
  aria-label="View"
  selectedKey={view}
  onSelectionChange={setView}
  items={[{ id: 'list', label: 'List', icon: <ListIcon /> }, { id: 'board', label: 'Board' }]}
/>
```
- 2 to 5 options, one always chosen (`ToggleButtonGroup` with single selection and no empty
  selection).
- A pill moves to the chosen option (React Aria's `SelectionIndicator`), 200ms, still under
  reduced motion.
- Arrow keys move, Space and Enter choose (React Aria). `size` sm or md, `stretch` to fill its box.
- Docs say when to use it rather than Tabs.

### 3.6 Kbd
`<Kbd>⌘</Kbd><Kbd>K</Kbd>`. A `<kbd>`: small mono text in a 1px box. Shows what it is given;
it does not guess the platform. Server-safe.

### 3.7 CommandPalette
```tsx
<CommandPalette
  sections={[
    { id: 'pages', title: 'Pages', items: [{ id: 'orders', label: 'Orders', href: '/orders', icon: <BoxIcon /> }] },
    { id: 'actions', title: 'Actions', items: [{ id: 'new', label: 'New invoice', onAction: create, keys: ['N'] }] },
  ]}
/>
```
- A modal dialog: a search input on top and the commands below (React Aria's `Autocomplete` with a
  `Menu`). Focus stays in the input; arrow keys move through the results; Enter runs the command or
  follows its link. Escape clears the text, then closes. Focus returns to where it was.
- Typing filters by label and `keywords`, ignoring case and accents. Sections with no results hide.
  No results: "No results for “{query}”" (a prop).
- An item: `id`, `label`, `icon`, `keywords`, `keys` (a hint shown with Kbd; the palette does not
  bind it), and `href` or `onAction`.
- Opens with `shortcut`: by default ⌘K on Apple devices and Ctrl+K elsewhere; `null` turns it off.
  The shortcut stops the browser's own Ctrl+K. Also `isOpen` and `onOpenChange`.
- `CommandPaletteTrigger` is a button that opens it and shows the shortcut with Kbd, for
  AppHeader's search slot. It shows the platform's key after it mounts.
- A page can load its own results: controlled `inputValue` and `onInputChange`, with the built-in
  filter off (`filter={null}`).
- 640px wide in the top third of the screen; full width on a phone.

### 3.8 ComboBox
```tsx
<ComboBox label="Country" items={countries} defaultSelectedKey="ee">
  {(c) => <ComboBoxItem id={c.code}>{c.name}</ComboBoxItem>}
</ComboBox>
```
- The Field parts (`label`, `description`, `errorMessage`), an input that looks like TextField and a
  chevron button that opens the list. The list is Select's popover and rows.
- Filters as you type, ignoring case and accents. `allowsCustomValue` keeps free text. React Aria's
  `menuTrigger` (input, focus or manual).
- `ComboBoxSection` for groups. With nothing to show the list says "No matches" (a prop).
- A story loads results from a server with React Stately's `useAsyncList`.
- One value. Picking several is wave 3's TagInput.

### 3.9 NumberField
- The Field parts; the input between a − and a + button, each a 44px target on touch screens.
- `minValue`, `maxValue`, `step`, and `formatOptions` (`Intl.NumberFormat`: currency, percent,
  units). Arrow keys step. The scroll wheel doesn't change it.
- The buttons' names come from React Aria, in the page's language.
- Same height and border as TextField.

### 3.10 Slider
`<Slider label="Volume" defaultValue={40} />`
- The label and the current value (formatted with `formatOptions`) on one line above the track.
- A 4px track, the filled part in `action`, a 20px thumb with a 44px touch area.
- `minValue`, `maxValue`, `step`. Arrow keys step, Page Up and Page Down take big steps, Home and
  End go to the ends (React Aria). Horizontal only in wave 2.

### 3.11 RangeSlider
`<RangeSlider label="Price" minValue={0} maxValue={500} defaultValue={[50, 200]} formatOptions={{ style: 'currency', currency: 'EUR' }} />`
- Slider with two thumbs, named "Minimum" and "Maximum" by default (props). The thumbs can't cross.
- The value line shows the range ("€50 – €200").

### 3.12 Stat
```tsx
<Stat label="Revenue" value="€48,210" change={{ value: '+12%', direction: 'up', tone: 'good' }} period="vs last month" />
```
- The label, the value large in tabular figures, then the change with an arrow and the period.
- `direction` (up, down, flat) and `tone` (good, bad, neutral) are separate: a cost going down is
  good. Good uses `success`, bad uses `danger`. The arrow is hidden from screen readers; the sign
  is in the text.
- No charts or sparklines. Server-safe. On a site, a few Stats in a Grid make a row of figures.

### 3.13 Meter
- How full something is (storage, a quota), not progress. React Aria's meter, ProgressBar's track.
- `label`, `value`, `minValue`, `maxValue`, and `valueLabel` ("7.2 of 10 GB").
- The fill turns `warning` from 80% and `danger` from 95% (`thresholds`, a prop). The value text
  always shows, so colour is never the only sign.

### 3.14 TagGroup
```tsx
<TagGroup label="Filters" items={filters} onRemove={(keys) => remove(keys)}>
  {(f) => <Tag id={f.id}>{f.label}</Tag>}
</TagGroup>
```
- Tags in a wrapping row under the label. With `onRemove`, each tag has a remove button
  ("Remove {tag}", a prop), and Backspace or Delete removes the focused tag. Arrow keys move
  (React Aria).
- `selectionMode` for filter chips: chosen tags show filled.
- `renderEmptyState` for an empty group.
- A tag's `href` goes through `safeHref` (React Aria moves it into `data-href`; the wave 1 rule).

### 3.15 TableFooter
```tsx
<Table aria-label="Invoices">
  <TableHeader>…</TableHeader>
  <TableBody items={rows}>…</TableBody>
  <TableFooter>
    <Row><Cell>Total</Cell><Cell align="end">€1,240</Cell></Row>
  </TableFooter>
</Table>
```
- One or more rows under the body: a 1px line above, medium weight, tabular figures.
- Not sortable and not selectable; it stays at the bottom when the body is sorted. Footer rows
  take no `detail`.

### Page blocks (3.16 to 3.27): shared rules
- A block goes inside a `Section`, under its `SectionHead`. It renders no `<section>` and no h2;
  its own headings start at h3 (`titleLevel` 3 or 4).
- Every picture is a `Photo` (alt required, its size set). No caption describes a picture; the
  names in PeopleRow and Quote are content about people, not captions.
- No carousel, marquee, timer or motion tied to scrolling. Linked cards lift 2px and linked photos
  zoom 1.03, as today.
- Everything sits on the `.wrap` lines and the twelve-column grid; nothing reaches out on one side
  only. `PhotoBand` is the one block that runs edge to edge, on both sides.
- Server-safe, except `Hours`.

### 3.16 FeatureGrid
`<FeatureGrid layout="bento" items={[{ title, text, icon, visual, href }]} />`
- `grid`: two across (or three, for 3 or 6 items) from 1024px, two from 640px, one below.
- `bento`: the first item spans two columns and two rows with its `visual`, and the rest (3 or 4)
  fill around it. Stacks in order on a phone.
- An item: a title (h3), text, and an `icon` (IconTile) or a `visual` (a Photo, an AppFrame, a UI
  fragment). With `href` the whole card is a link.

### 3.17 LogoRow
`<LogoRow label="Teams that run on Komune" logos={[{ name: 'Nordhaus', logo: <img … />, href }]} />`
- A quiet label above a grid of equal cells: up to 8 logos, four across from 768px, two or three
  below.
- Logos come from the page and keep their own colours. `name` is the alt text. The package ships no
  logos.

### 3.18 Steps
`<Steps items={[{ title, text, visual }]} />`
- An `<ol>` of 3 or 4 steps: the number set large (01, 02…), a title (h3), text, and an optional
  `visual` under the text.
- Across from 1024px; stacked below, the number on the left.
- Not TimelineList, which is for dated entries.

### 3.19 Pricing
```tsx
<Pricing
  plans={[{
    id: 'team', name: 'Team', price: '€12', period: 'per user a month', description: '…',
    features: ['Recurring invoices', 'Ten users'],
    action: { label: 'Start a free trial', href: '/signup?plan=team' },
    highlight: 'Most teams pick this',
  }]}
  note="Prices without VAT."
/>
```
- 2 to 4 plan cards in a row from 1024px, equal heights, the actions lined up at the bottom.
  Stacked in the same order below.
- A plan with `highlight` gets a 2px `action` line and its label.
- Prices are strings the page formats (currency, tax). Features are a ruled list with checks. The
  plan name is an h3.

### 3.20 ComparisonTable
```tsx
<ComparisonTable
  caption="Compare plans"
  plans={['Starter', 'Team', 'Business']}
  highlight={1}
  groups={[{ title: 'Invoicing', rows: [
    { feature: 'Recurring invoices', values: [false, true, true] },
    { feature: 'Users', values: ['1', '10', 'Unlimited'] },
  ] }]}
/>
```
- A real `<table>`: a caption (it can be visually hidden), the plans as column headers, the
  features as row headers, each group's title as a row across.
- `true` shows a check with hidden text "Included", `false` a dash with "Not included" (props);
  text shows as given. The `highlight` column sits on `surface-2`.
- On a phone the table scrolls sideways inside its own frame with the feature column held in place;
  the page never scrolls sideways. The frame is a focusable region, so a keyboard can scroll it.
- Not React Aria's Table: this is static content and needs no grid keyboard.

### 3.21 Quote
```tsx
<Quote
  text="We send invoices in ten minutes instead of an afternoon."
  name="Mari Tamm" role="Finance lead, Nordhaus"
  photo={{ src, alt: 'Mari Tamm', width: 800, height: 800 }}
  figure={{ value: '−80%', label: 'time on invoicing' }}
/>
```
- A `<figure>`: the quote set large in a blockquote (not italic), then the name and role in the
  `<figcaption>`, with an optional square photo and an optional figure beside it. `cite` links the
  source.
- One quote. No rotation, ratings or walls.

### 3.22 PeopleRow
`<PeopleRow people={[{ name, role, photo, href }]} />`
- Four across from 1024px, three from 768px, two below. Photos cropped 4:5; the name (h3) and role
  under each.
- With `href`, the photo zooms and the name underlines on hover.

### 3.23 PhotoPair
`<PhotoPair split="wide-left" photos={[a, b]} />`
- Two photos side by side from 640px, the same height: `equal` (6 and 6 columns), `wide-left`
  (7 and 5) or `wide-right` (5 and 7). Stacked below 640px.

### 3.24 PhotoBand
`<PhotoBand photo={{ … }} />`
- One photo edge to edge across the screen, 21:9 from 1024px and 4:5 on a phone (`sources` and
  `phonePosition` keep the subject in frame). `priority` when it is near the top.

### 3.25 AppFrame
`<AppFrame url="app.komune.example/invoices"><Photo … /></AppFrame>`
- A browser frame around a product screen: a top bar with three dots and the address, a 1px line,
  the radius scale. The bar is decoration (hidden from screen readers); the screen inside carries
  its own alt text or labels.
- The child is a screenshot (`Photo`) or live HTML. The frame takes the child's aspect ratio and
  shrinks with it on a phone.

### 3.26 Hours
```tsx
<Hours
  timeZone="Europe/Tallinn"
  week={{ mon: [['08:00', '18:00']], tue: [['08:00', '18:00']], sat: [['10:00', '16:00']], sun: 'closed' }}
  special={[{ date: '2026-12-24', hours: [['08:00', '14:00']], label: 'Christmas Eve' }]}
/>
```
- The seven days, Monday first (`firstDay`), each with one or more ranges or "Closed". Times are
  formatted for `locale`. A range may pass midnight ('18:00' to '02:00'). A day left out is closed.
- After the page loads it marks today's row and shows a status line, worked out in `timeZone` (the
  venue's, not the visitor's): "Open now · closes at 18:00" or "Closed · opens tomorrow at 08:00".
  It updates every minute. The server render shows the week only, with the status line's height
  kept, so nothing shifts and a cached page is never wrong.
- `special` dates replace the week's hours on that date and are listed under the week from 30 days
  before.
- `showStatus={false}` turns the line off. Docs: show it only when the hours are real.
- Every word is a prop ("Open now", "Closed", "closes at {time}", "opens {day} at {time}").

### 3.27 FAQ
`<FAQ items={[{ id: 'refunds', question: 'Can I get a refund?', answer: <>…</> }]} />`
- Every answer shows. The question (h3) and its answer side by side from 1024px (the question a
  third of the width), stacked below, rows ruled by 1px lines.
- Each question has an `id`, so a link can point at it.
- No structured data: that needs an inline script. A page adds it itself if its policy allows.

## 4. Architecture changes
- **Homes:** `foundations` gets Kbd, ToggleButton and Toolbar; `forms` gets ComboBox, NumberField,
  Slider, RangeSlider and SegmentedControl; `overlays` gets CommandPalette; `navigation` gets
  BottomNav; `data` gets Stat, TagGroup and TableFooter; `feedback` gets Meter; `site` gets
  ActionBar and the 12 blocks.
- **No new import edge.** ComboBox uses the existing `forms → overlays/Popover` edge, as Select
  does. CommandPalette stays inside `overlays` with its own input. BottomNav's More reads
  AppShellContext inside `navigation`. Design records the homes, "blocks, not sections" and the
  shortcut and clock rules in ADR-012.
- **Server-safe:** 13 of the 27 (Kbd, Stat and 11 blocks). check-dist's lists grow with them.
- **Inline styles (content security policy):** Slider and RangeSlider (thumb and fill positions),
  Meter (its fill, as ProgressBar) and, if the spike finds one, SegmentedControl's pill set a
  `style` attribute. The README's policy note and the server-render test's list of style
  properties grow to match.
- **motion.css** adds: ActionBar sliding up, SegmentedControl's pill moving, ToggleButton stepping
  like Button. ComboBox and CommandPalette use the overlay fade and scale. All of it rests under
  reduced motion and `data-motion="off"`. ActionBar shows or hides when an element leaves or comes
  into view; nothing follows the scroll position.
- **No new colours.** ToggleButton, SegmentedControl, BottomNav's current item, Stat and Meter reuse
  existing roles; each new pair gets a contrast check in light and dark.
- **Strings:** every default ("Quick actions", "Main pages", "{count} new", "No results for
  “{query}”", "No matches", "Minimum", "Maximum", "Remove {tag}", "Included", "Not included", the
  Hours words) is a prop, as in v1 and wave 1.
- **Links from data:** wherever React Aria moves an `href` into `data-href` (Tag, CommandPalette's
  menu items, ComboBox's rows), it goes through `safeHref` first; the wave 1 test covers them.
- **size-limit** gets lines for "ComboBox + NumberField + Slider", "CommandPalette" and "page blocks
  (server-safe)". The first-import budget (Button, TextField, Dialog: 45 kB) must not move; the
  whole-app and whole-site budgets may rise, with the reason in the pull request.

## 5. Quality gates
The v1 gates (v1 spec section 6) apply to every new part:
- A keyboard test for every interactive part, and axe with no violations in light and dark.
- Stories with every state, light and dark side by side, clean in the a11y sweep.
- Every new part renders to a string in the server-render test.

Plus:
- **CommandPalette:** the shortcut opens and closes it, focus returns, Escape clears then closes,
  filtering ignores accents, and `null` turns the shortcut off.
- **ActionBar:** hidden and `inert` while a watched element is on screen, shown when none is, and
  its spacer is there.
- **BottomNav:** the longest path match is current, More opens the drawer, and `main` is padded.
- **Hours:** fixed clocks across the daylight-saving changes in Europe/Tallinn and America/New_York,
  ranges past midnight, special dates, and a visitor in another time zone.
- **Phone stories at 390px:** ActionBar on a site page, BottomNav in AppShell, Pricing,
  ComparisonTable and a bento FeatureGrid.
- The Site Page and AppShell stories keep their geometry at 390, 820 and 1440 when the new parts
  are not used.
- Every existing test passes unchanged.
- Released as 0.2.0 (a minor, ADR-008), the first release published from Actions through trusted
  publishing (ADR-011).

## 6. Not in wave 2
- **Wave 3:** DatePicker, DateRangePicker, Calendar and TimeField; FileUpload; TagInput (picking
  several values); the React Hook Form adapter; Stepper; column resizing; ListView; Tree; DataTable.
- **Not planned:** a period switch inside Pricing, a vertical Slider, an overflow menu for Toolbar,
  FAQ structured data, logo files, a phone frame for AppFrame.
- **Left out on purpose** (as proposed): carousels and tabs on a timer, headers that shrink or hide
  on scroll, scroll reveal and parallax, charts, a colour picker, star ratings, testimonial walls.

## 7. Risks

| Risk | Mitigation |
|---|---|
| 27 parts, twice wave 1 | Built in batches on one `wave-2` branch, each batch green on `check:full` before the next; one release at the end |
| Slider, Meter and SelectionIndicator write inline styles into server HTML | The first task is a spike that lists them; the README and the server-render test follow |
| `SelectionIndicator` is new in React Aria and may change in a minor | React Aria stays pinned to `~1.23`; tests check its attributes; fallback: our own pill in CSS |
| ⌘K or Ctrl+K is taken by the browser or the page | The palette stops the browser's shortcut while it is mounted; `shortcut` can be changed or turned off |
| A fixed bar covers content or the field being typed in | ActionBar's spacer and AppShell's padding; tested at 390px with a focused field; if the phone keyboard pushes a bar over the field, the bar hides while a text field has focus |
| Opening hours wrong around daylight saving or midnight | `Intl` with the venue's time zone; the clock tests in section 5 |
| ComparisonTable too wide for a phone | Its own scroll frame, the feature column held, a focusable region |
| `TableFooter` with our Table wrapper and detail rows | Part of the first spike |
| Screen readers with the palette's results (focus stays in the input) | React Aria's `Autocomplete` pattern as documented; axe; a manual check with a screen reader before release |
| Bundle growth | The new size-limit lines; the first-import budget fixed |

## 8. Order of work (Planning sets it)
1. **Spike:** TableFooter with detail rows; inline styles from Slider, Meter and SelectionIndicator
   in server HTML; Autocomplete inside our modal; ActionBar's observer.
2. **Foundations:** Kbd, ToggleButton, Toolbar.
3. **Forms:** ComboBox, NumberField, Slider, RangeSlider, SegmentedControl.
4. **Data and feedback:** Stat, Meter, TagGroup, TableFooter.
5. **CommandPalette.**
6. **Phone bars:** BottomNav with AppShell's slot, ActionBar.
7. **Page blocks:** the 12 site blocks.
8. **Release:** stories, README, size-limit lines, the changeset.
