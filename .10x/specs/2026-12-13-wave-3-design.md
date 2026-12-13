# Wave 3: app-side variants (cards, side menu, page header, settings) — design spec

**Date:** 2026-12-13 · **Status:** Approved by the owner 2026-12-13
**Feature slug:** `wave-3` · **Follows:** `2026-12-12-wave-2-design.md` · **Release:** 0.3.0

## 1. Purpose

Most app parts come in one look. A dashboard can place `Stat`s and tables, but every card is the
same bordered box, the side menu is always a full 256px column, and a page's top (title,
breadcrumbs, actions, sub-pages) and a settings page are built by hand each time. Wave 3 gives the
app side ready-made variants:
- **Cards:** three looks, a header and a footer, and four ready-made cards.
- **Side menu:** collapses to a strip of icons, takes a top and a bottom slot, and has a floating
  look.
- **Page header and settings:** a page's top, a settings layout and a bar for unsaved changes.
- **Smaller looks:** pill tabs, a compact table, and empty states in three sizes.

Every default stays today's look and nothing is renamed: an app that upgrades and changes nothing
looks the same.

## 2. Decisions from brainstorming (2026-12-13)

"Owner" marks the owner's answers; "proposed" marks defaults for the owner to confirm in review.

| Question | Answer |
|---|---|
| What next | Ready-made variants, not charts (charts: "maybe not now") (owner) |
| App or site side first | App side; the site side (heroes, closings, features, quotes, a minimal footer, a band of figures) is the next wave (owner) |
| Which app parts | All four groups: cards, side menu, page header and settings, smaller looks (owner) |
| How the side menu collapses | A button switches between the full menu and the icon strip; it stays until switched back. No opening on hover (owner) |
| Is the collapsing menu on by default | No: `AppShell collapsible` turns it on, with the tablet strip. Without it, the menu works as today (full from 1024px, a drawer below) (proposed) |
| Where the collapsed state lives | In `AppShell`, uncontrolled by default, controllable (`collapsed`, `onCollapsedChange`). The package stores nothing; an app that wants to remember it uses a cookie, so server HTML is right on the first paint (proposed) |
| What the strip shows | Top-level items as icons, names in tooltips. A parent whose child is current is marked current. A parent without its own link expands the menu and opens its group; on tablets, where the strip is fixed, it opens the drawer (proposed) |
| Looks as props or as parts | A change of look is a `variant` prop (as `SiteFooter`); a different layout is a named part (`StatCard`, `PageHeader`) (proposed) |
| ProfileCard layouts | `stacked` (centred, for a team grid) and `row` (avatar beside the text, for lists) (proposed) |
| Where the save bar sits | Stuck to the bottom of the page's main area, above `BottomNav` on phones; it never covers the side menu (proposed) |
| Release | 0.3.0, a minor (ADR-008). Wave 2's spec called the dates and forms list "wave 3"; it moves after the site-side variants (proposed) |

## 3. Components

| # | Part | Folder | Built on | Server-safe |
|---|---|---|---|---|
| 1 | `Card` and `LinkCard`: `variant` | data | today's Card, LinkCard | Card yes, LinkCard no (as today) |
| 2 | `CardHeader`, `CardFooter` | data | Heading, Text | yes |
| 3 | `StatCard` | data | Card, Stat, TextLink | yes |
| 4 | `ProfileCard` | data | Card, Avatar | yes |
| 5 | `SettingsCard` | data | Card, Heading, Text | yes |
| 6 | `ListCard` | data | Card, `<ul>`, TextLink | yes |
| 7 | `SideNav`: the icon strip, `header` and `footer` | navigation | NavigationTree, Tooltip | no (as today) |
| 8 | `AppShell`: `collapsible`, `collapsed`, `navVariant` | navigation | today's AppShell | no (as today) |
| 9 | `PageHeader` | navigation | Heading, RAC `Link` | no |
| 10 | `SettingsSection` | forms | Heading, Text | yes |
| 11 | `SaveBar` | forms | Button | no |
| 12 | `Tabs`: `variant` | navigation | today's Tabs | no (as today) |
| 13 | `Table`: `density` | data | today's Table | no (as today) |
| 14 | `EmptyState`: `size` | feedback | today's EmptyState | yes (as today) |

### 3.1 Card looks
```tsx
<Card variant="filled">…</Card>
<LinkCard href="/orders" variant="raised">…</LinkCard>
```
- `outline` (default, today's): surface ground, a 1px line.
- `filled`: `surface-2` ground, no visible line.
- `raised`: surface ground and `shadow-raised`. In dark mode, where a shadow barely shows, it keeps
  a faint line.
- Every look keeps a 1px border (transparent where it isn't drawn), so switching looks never moves
  the content.
- `LinkCard` keeps its hover and press in every look (motion.css): `outline` darkens its line,
  `filled` moves its ground a step, `raised` lifts 2px.

### 3.2 CardHeader and CardFooter
```tsx
<Card>
  <CardHeader title="Invoices" description="Last 30 days" action={<Button size="sm">Export</Button>} />
  …
  <CardFooter>
    <TextLink href="/invoices">See all invoices</TextLink>
  </CardFooter>
</Card>
```
- `CardHeader`: title (a Heading, `headingLevel` default 3, card size), an optional description, an
  optional action on the right. On narrow cards the action wraps under the title.
- `CardFooter`: a line above that runs edge to edge, its items in a row at the end
  (`align="start"` puts them at the start).
- Both line up with the card's padding whatever its size: `Card` sets its padding as a CSS
  variable that they read.

### 3.3 StatCard
```tsx
<StatCard label="Revenue" value="€48,200" change={{ value: '+12%', direction: 'up', tone: 'good' }}
  period="vs last month" icon={<ChartIcon />} href="/reports/revenue" linkLabel="View report" />
```
- A `Stat` in a card. Optional icon in an `IconTile` beside the label.
- `href` adds a footer link (`linkLabel`, default "View details"); the card itself is not a link,
  so the figure is not read as part of a link's name.
- A few in a `Grid` make a dashboard's row of figures.

### 3.4 ProfileCard
```tsx
<ProfileCard name="Dana Reyes" role="Designer" avatar={{ src: '/dana.jpg' }}
  meta={['Tallinn', 'dana@studio.example']} actions={<Button size="sm">Message</Button>} />
```
- `layout="stacked"` (default): avatar, name and role centred, meta lines, actions under them.
- `layout="row"`: avatar on the left, text beside it, actions on the right (under the text on
  phones).
- `href` links the name (a `TextLink`, through `RouterProvider`).
- The name is a heading (`headingLevel`, default 3).

### 3.5 SettingsCard
```tsx
<SettingsCard title="Two-step sign-in" description="Ask for a code when you sign in on a new device."
  control={<Switch aria-label="Two-step sign-in" />} />
<SettingsCard tone="danger" title="Delete the workspace" description="Removes every order and invoice for good."
  control={<Button variant="secondary">Delete the workspace</Button>} />
```
- Title and description on the left, the control on the right; on phones the control goes under
  the text.
- `tone="danger"`: the line and the title in `danger` (the line gets a 3:1 contrast check in light
  and dark).
- The control is the app's: the card names nothing for it, so a switch needs its own label.

### 3.6 ListCard
```tsx
<ListCard title="Recent orders" action={<Button size="sm">New order</Button>}
  items={[{ id: '1042', title: 'Order 1042', detail: 'Nordhaus · 2 boards', value: '€240',
    leading: <Avatar name="Nordhaus" />, href: '/orders/1042' }]}
  seeAll={{ label: 'See all orders', href: '/orders' }} empty="No orders yet" />
```
- `CardHeader` on top, rows in a `<ul>`, `CardFooter` with the "See all" link.
- A row: an optional leading node (icon or avatar), title and detail, a value on the right. With
  `href` the whole row is a link with a hover ground: React Aria's `Link` (a real `<a>`, guarded
  by React, through `RouterProvider`) in a small client part, so `ListCard` itself stays
  server-safe.
- No rows: the `empty` text (default "Nothing here yet") in place of the list. It is plain text:
  `data` does not import `EmptyState` from `feedback` (layer rule).

### 3.7 SideNav: the icon strip and its slots
```tsx
<AppShell collapsible navVariant="inset" header={…}
  nav={
    <SideNav currentHref={pathname} sections={sections}
      header={<WorkspaceSwitcher />} headerCompact={<WorkspaceMark />}
      footer={<AccountMenu />} footerCompact={<AccountAvatar />} />
  }
>
```
- **The strip** is 64px wide. Each top-level item shows its icon; one without an icon shows its
  first letter in a tile. Its name stays in the link for screen readers and shows in a tooltip on
  hover and keyboard focus (300ms, to the right). Badges become a small dot on the icon; the count
  stays in the name.
- Section titles become thin lines. Nested items are not shown in the strip (decision table).
- **Server HTML is right at every width:** the strip on tablets is pure CSS. Tooltips turn on only
  while the strip shows.
- **The drawer never shows the strip:** the same `nav` renders full in the drawer.
- **`header` and `footer`** sit above and below the items in the full menu (and in the drawer).
  `headerCompact` and `footerCompact` take their place in the strip; without them the slot is
  hidden there (64px is too narrow to guess).

### 3.8 AppShell: collapsing and the inset look
- `collapsible` turns on:
  - a button at the bottom of the side menu ("Collapse menu" / "Expand menu", both props, with
    `aria-expanded` and `aria-controls` on the menu);
  - from 1024px: the full menu or the strip, as the button sets it;
  - from 768 to 1023px: always the strip (the header's menu button still opens the full menu in a
    drawer);
  - under 768px: as today (the drawer, and `BottomNav` if the app has one).
- `defaultCollapsed` or `collapsed` with `onCollapsedChange`. The column's width moves in 200ms
  (motion.css); under reduced motion and `data-motion="off"` it switches at once.
- `navVariant="inset"`: the menu becomes a panel inset by 8px, `surface` ground, `radius-panel`,
  no line beside it. `plain` (default) is today's column.

### 3.9 PageHeader
```tsx
<PageHeader title="Orders" description="Everything sold this year."
  breadcrumbs={<Breadcrumbs>…</Breadcrumbs>}
  actions={<><Button variant="secondary">Export</Button><Button>New order</Button></>}
  tabs={[{ id: 'all', label: 'All', href: '/orders' }, { id: 'open', label: 'Open', href: '/orders/open', count: 4 }]}
  currentHref={pathname} />
```
- Breadcrumbs above, the title (h1 by default, `headingLevel`), description under it, actions on
  the right. On phones the actions wrap under the title.
- `tabs` are links to sub-pages, not `Tabs` (no panels): a `<nav>` named by `tabsLabel` (default
  "Sections of this page") with today's underline look. The current one, found by the longest path
  match (`currentItemId`, moved from BottomNav to a shared helper), has `aria-current="page"`. A
  count reads "{count} items" (a prop). The row scrolls sideways on phones, the current tab in view.

### 3.10 SettingsSection
```tsx
<SettingsSection id="profile" title="Profile" description="How others see you.">
  <TextField label="Name" />
  …
</SettingsSection>
```
- A `<section>` named by its heading (`headingLevel`, default 2). From 1024px the title and
  description take the left third and the fields the rest; below that they stack.
- Sections in a row are divided by a line; the first has none.

### 3.11 SaveBar
```tsx
<SaveBar dirty={isDirty} onDiscard={reset} formId="settings" isSaving={saving} />
```
- Shown while `dirty`: "Unsaved changes" on the left, Discard and Save on the right. Save submits
  the form named by `formId` (or calls `onSave`). `isSaving` shows Save's pending state.
- Placed last in the page's content and stuck to the bottom of `main` (sticky, not fixed): it
  never covers the side menu. On phones it sits above `BottomNav` (AppShell sets BottomNav's
  height as a CSS variable).
- While hidden it is `inert`. When it appears, a polite live region says "Unsaved changes" once.
- It slides up in 200ms; under reduced motion it just appears. All words are props.

### 3.12 Tabs: pills
- `Tabs variant="pills"`: the chosen tab on a `surface-2` pill in `ink`, the others `muted`, no
  line under the list. `underline` (default) is today's look. Vertical tabs take both looks.

### 3.13 Table: compact
- `Table density="compact"`: header 36px, cells 8px top and bottom (today: 44px and 12px).
  `comfortable` (default) is today's. On touch screens, controls in rows (RowToggle, checkboxes)
  keep their 44px targets, as today.

### 3.14 EmptyState: sizes
- `size="compact"`: less space and a 36px icon, for inside a card or a table.
- `default`: today's.
- `size="page"`: fills the main area's height, centred; for an empty list page or a first run.

## 4. Architecture changes
- **Homes:** cards in `data`; strip, slots, AppShell props and PageHeader in `navigation`;
  SettingsSection and SaveBar in `forms`.
- **One new import edge:** `navigation → overlays/Tooltip.js`, for the strip's names. A tooltip in a
  portal is not clipped by the menu's scroll area; a CSS label inside it would be. Design records
  the edge, the strip's rules and "looks are props, layouts are parts" in ADR-013.
- **No new colours.** New pairs get contrast checks in light and dark: text on the filled card and
  the pill (already checked: ink and muted on `surface-2`), SettingsCard's danger line (3:1 on
  `surface` and `bg`).
- **Server-safe:** seven new modules (CardHeader, CardFooter, StatCard, ProfileCard, SettingsCard,
  ListCard, SettingsSection); Card and EmptyState stay server-safe with their new props. Links
  inside them are client parts they render. check-dist's lists grow with them.
- **Inline styles (CSP):** none planned; the server-render test checks every new part.
- **motion.css:** the column's width, SaveBar sliding up, the card looks' hover. All rest under
  reduced motion and `data-motion="off"`.
- **Strings:** "Collapse menu", "Expand menu", "Unsaved changes", "Save", "Discard", "View
  details", "Nothing here yet", "Sections of this page", "{count} items" are props.
- **size-limit:** the app frame budget (65 kB, now 57.2) takes Tooltip; it may rise with the reason
  in the pull request. A new line for "the four ready-made cards (server-safe)". The first-import
  budget must not move.

## 5. Quality gates
The v1 gates apply to every new part: keyboard tests, axe in light and dark, stories with every
variant side by side in both themes and clean in the sweep, the server-render test. Plus:
- **Unchanged by default:** the existing AppShell, Card, Tabs, Table and EmptyState stories keep
  their geometry at 390, 820 and 1440, and every existing test passes unchanged.
- **The strip:** the button collapses and expands with `aria-expanded`; names show in tooltips on
  hover and focus; a current child marks its parent; the strip at 820; the drawer full at 390;
  controlled and uncontrolled; no layout shift on load when `collapsed` comes from the server.
- **SaveBar:** hidden and `inert` while clean; shown and announced once when dirty; Save submits
  the form; above BottomNav at 390.
- **PageHeader:** the longest match is current; the tab row scrolls with the current tab in view
  at 390.
- **Focus rings** on every new control (the check added in wave 2's QA).
- Released as 0.3.0 through trusted publishing.

## 6. Not in wave 3
- **Next wave (site side):** hero variants (beside a photo, centred on a photo, type only, a
  product screenshot, a signup field), Closing variants (photo, brand band, beside a form),
  FeatureGrid's icon list and alternating rows, Quote variants, a minimal SiteFooter, a band of
  figures.
- **After that:** wave 2's list (DatePicker, DateRangePicker, Calendar, TimeField, FileUpload,
  TagInput, the React Hook Form adapter, Stepper, column resizing, ListView, Tree, DataTable).
- **Not planned:** a menu that opens on hover, a keyboard shortcut to collapse, flyout submenus in
  the strip, a sidebar on the right, a sidebar you resize by dragging, charts (for now).

## 7. Risks

| Risk | Mitigation |
|---|---|
| Tooltip around a NavigationTree item's link | A spike first; fallback: the tooltip wraps the icon only, the link keeps its name |
| The width transition or the strip shows the wrong state on first paint | The strip is CSS from the `collapsed` attribute and media queries; the docs say to keep the choice in a cookie, not `localStorage` |
| Existing apps change on upgrade | Every new behaviour is behind a prop; the geometry check against `main` |
| A shadow that vanishes in dark mode | `raised` keeps a faint line in dark mode |
| SaveBar under the phone keyboard or over BottomNav | Sticky above BottomNav's height; checked at 390 with a focused field |
| CardHeader and CardFooter misaligned with the card's padding | The padding as a CSS variable; stories at every padding size |
| The app frame budget | Measured in the spike; the rise justified in the pull request |

## 8. Order of work (Planning sets it)
1. **Spike:** Tooltip in a NavigationTree item; the grid column's width transition; the card's
   padding variable.
2. **Cards:** looks, CardHeader, CardFooter, the four ready-made cards.
3. **Smaller looks:** Tabs pills, Table compact, EmptyState sizes.
4. **Side menu:** AppShell's props, the strip, the slots, the inset look.
5. **Page header and settings:** PageHeader, SettingsSection, SaveBar.
6. **Release:** stories, README, size-limit, server render, the changeset.
