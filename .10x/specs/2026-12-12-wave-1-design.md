# Wave 1: app navigation, collapsible content and table rows — design spec

**Date:** 2026-12-12 · **Status:** Draft, awaiting the owner's review
**Feature slug:** `wave-1` · **Follows:** `2026-12-11-ui-package-design.md` (v1) · **Release:** 0.2.0

## 1. Purpose

v1 gives a client dashboard its forms, overlays and a table, but no frame to put them in: no app
header, no sidebar, nothing that opens and closes in place, and table rows that cannot show more.
Sites get one header layout and a footer that only comes inside `Closing`. Wave 1 adds the app
chrome, the collapsible parts and the table rows, and widens the site header and footer.

## 2. Decisions from brainstorming (2026-12-12)

| Question | Answer |
|---|---|
| What goes first | Wave 1 of the expansion list: 13 items, below (owner) |
| "Header" vs "navbar" | Two named headers: `SiteHeader` (sites, exists) and `AppHeader` (apps, new). No generic `Header` |
| "Collapsible table cell" | Two parts: rows that open a detail row beneath them, and long cells that fold to two lines |
| Expandable rows | Our own detail row (a toggle button and a row whose one cell spans every column), not React Aria's tree rows, whose switch is not in its public types in 1.23 |
| Nested child rows (tree table) | Not in wave 1; revisit when React Aria makes them public |
| Footer | `SiteFooter` split out of `Closing`; `Closing` uses it and keeps its props |
| Mega panel | Flat (its ground and a 1px line, no shadow or blur); opens on hover after 150ms, or on its toggle button by click or keyboard; the word itself stays a link |
| Accordion name | React Aria's names: `Disclosure` and `DisclosureGroup` (the accordion). No alias |
| AppHeader top-level links | Not in wave 1: the sidebar holds the navigation |

## 3. Components

Set: **app** is `@emilirgi/ui`, **site** is `@emilirgi/ui/site`. "Server-safe" means no
`"use client"`: it renders in a Server Component.

| # | Component | Folder | Set | Built on | Server-safe |
|---|---|---|---|---|---|
| 1 | `Disclosure`, `DisclosureGroup` | foundations | app | RAC `Disclosure`, `DisclosureGroup` | no |
| 2 | `SkipLink` | foundations | app | `<a>` | yes |
| 3 | `SearchField` | forms | app | RAC `SearchField`, Field parts | no |
| 4 | `NavMenu`, `NavMenuGroup` | navigation | app | Disclosure | no |
| 5 | `SideNav` | navigation | app | RAC `NavigationTree` | no |
| 6 | `AppHeader` | navigation | app | IconButton, Link | no |
| 7 | `AppShell` | navigation | app | AppHeader, SideNav, Drawer, SkipLink | no |
| 8 | Table detail rows (`Row` `detail`, `RowToggle`) | data | app | RAC `Row`, `Cell colSpan` | no |
| 9 | `TruncatedCell` | data | app | Cell | no |
| 10 | `DescriptionList` | data | app | `<dl>` | yes |
| 11 | `EmptyState` | feedback | app | Heading, Text | yes |
| 12 | `SiteHeader` variants and mega panel | site | site | NavMenu | no |
| 13 | `SiteFooter` (and `Closing` on top of it) | site | site | Grid, Heading | yes |

### 3.1 Disclosure and DisclosureGroup
```tsx
<DisclosureGroup defaultExpandedKeys={['returns']}>
  <Disclosure id="shipping" title="Shipping">Orders leave the same day…</Disclosure>
  <Disclosure id="returns" title="Returns">Thirty days, no questions…</Disclosure>
</DisclosureGroup>
```
- `Disclosure`: `title`, `children` (the panel), `headingLevel` (2 to 4, default 3), and React
  Aria's `id`, `isExpanded`, `defaultExpanded`, `onExpandedChange`, `isDisabled`.
- `DisclosureGroup`: one open at a time by default; `allowsMultipleExpanded` lets several open.
  Controlled with `expandedKeys` and `onExpandedChange`.
- Look: rows ruled by a 1px line, the title at `lead` size, a chevron on the right that turns
  when open. One look, no variants.
- The trigger is a button inside a heading (the WAI-ARIA accordion pattern). Enter and Space
  toggle it.
- In foundations: it is general content, and navigation (NavMenu) and site (the header's sheet)
  both use it.

### 3.2 SkipLink
`<SkipLink href="#main">Skip to content</SkipLink>`. Hidden until it has focus, then shown at the top
left. Default text "Skip to content". `SiteHeader` and `AppShell` use it, so there is one skip link
in the package.

### 3.3 SearchField
React Aria's SearchField with the Field parts: `label` (or `aria-label` when there is none), a
search icon, a clear button (label "Clear search" by default), `description`, `errorMessage`.
Escape clears it. Same height and border as TextField.

### 3.4 NavMenu
The WAI-ARIA disclosure navigation pattern with top-level links: a nav word that is a link, with a
small toggle button beside it that opens a panel of links. Not `role="menu"`: these are links on a
page.
```tsx
<NavMenu label="Products" href="/products">
  {/* the panel: link columns and an optional picture card */}
</NavMenu>
```
- Open with the toggle (click, Enter or Space), or by hover after 150ms on a fine pointer. A
  pointer that leaves closes it after 300ms, so it can cross to the panel.
- Close on Escape (focus back to the toggle), on focus leaving the item, on a click outside, and on
  a link in the panel.
- `toggleLabel` names the toggle; it defaults to "More in {label}" when the label is a string
  and is required otherwise.
- Only one NavMenu in a `NavMenuGroup` is open at a time (a DisclosureGroup). SiteHeader wraps its
  menus in one; a custom header does the same.
- The panel is positioned by its container (the header), not by an overlay: it is not modal and
  does not trap focus.

### 3.5 SideNav
The sidebar of an app, on React Aria's `NavigationTree` (new in 1.23).
```tsx
<SideNav
  currentHref="/billing/invoices"
  sections={[
    { id: 'main', items: [{ id: 'home', label: 'Home', href: '/', icon: <HomeIcon /> }] },
    {
      id: 'billing',
      title: 'Billing',
      items: [
        { id: 'invoices', label: 'Invoices', href: '/billing/invoices', badge: <Badge>3</Badge> },
        { id: 'plans', label: 'Plans', children: [{ id: 'team', label: 'Team', href: '/billing/plans/team' }] },
      ],
    },
  ]}
/>
```
- An item: `id`, `label`, `href` (a link) or `children` (a group that opens), `icon`, `badge`.
  Two levels look right; a third is allowed and indents once more.
- `currentHref` becomes `selectedRoute`: that item has `aria-current="page"` and a 2px bar in
  `action` on its left. The groups above it start open.
- Arrow keys move, Right and Left open and close a group, Enter follows a link (React Aria).
- In a `<nav>` named by `label` (default "Main"). 256px wide when it stands beside the page.

### 3.6 AppHeader
The top bar of an app: the brand on the left, a search slot, and an actions slot on the right.
```tsx
<AppHeader
  brand={{ name: 'Komune', mark: <Mark />, href: '/' }}
  search={<SearchField aria-label="Search orders" />}
  actions={<UserMenu />}   /* the app's own: DropdownMenu with an Avatar trigger, a bell, … */
/>
```
- 64px tall, opaque ground, a 1px line under it, sticky at the top. No blur, shrink or hide.
- The actions are a slot, so the header doesn't import menus or overlays.
- Inside `AppShell`, under 1024px, it shows a menu button that opens the sidebar.
- Under 640px the search slot moves under the bar, full width.

### 3.7 AppShell
```tsx
<AppShell header={<AppHeader … />} nav={<SideNav … />} navLabel="Menu">
  {page}
</AppShell>
```
- From 1024px: the header across the top, the sidebar on the left (sticky, its own scroll), the
  page to the right.
- Under 1024px the sidebar opens in a `Drawer` from the left. A link in it closes the drawer.
  Focus returns to the menu button (Drawer).
- Renders the `SkipLink` first and `<main id="main" tabIndex={-1}>` around the page.
- The page passed as `children` can be a Server Component.

### 3.8 Table detail rows
```tsx
<Table aria-label="Orders" expandedKeys={open} onExpandedChange={setOpen}>
  <TableHeader>
    <Column isRowHeader>Order</Column>
    <Column align="end">Total</Column>
  </TableHeader>
  <TableBody items={orders}>
    {(o) => (
      <Row id={o.id} detail={<OrderLines order={o} />}>
        <Cell><RowToggle />{o.number}</Cell>
        <Cell align="end">{o.total}</Cell>
      </Row>
    )}
  </TableBody>
</Table>
```
- `Table` takes `expandedKeys`, `defaultExpandedKeys` and `onExpandedChange`.
- A `Row` with `detail` renders, when open, a second row right under it: one cell spanning every
  column, on `surface-2`. Sorting moves the pair together, because the row renders its detail.
- `RowToggle` is the chevron button for its row: `aria-expanded`, `aria-controls` pointing at the
  detail row, label "Show details" by default. Arrow keys reach it; Enter and Space toggle.
- Detail rows can't be selected; the spike settles how (likely `disabledKeys` from the table).

### 3.9 TruncatedCell
`<TruncatedCell lines={2}>{longText}</TruncatedCell>`. A Cell whose text is cut to `lines` lines.
A "Show all" button (then "Show less") appears only when the text overflows. The full text is
always in the page, so screen readers read all of it; the cut is visual.

### 3.10 DescriptionList
`<DescriptionList items={[{ term: 'Plan', details: 'Team, yearly' }]} />`. A `<dl>`: term and
details side by side from 640px (term a third of the width), stacked on a phone, rows ruled by 1px
lines. Server-safe.

### 3.11 EmptyState
`<EmptyState icon={…} title="No invoices yet" headingLevel={2} action={<Button>Create an invoice</Button>}>`
with a line of text as children. Centred in its box. Works as a Table's `renderEmptyState`.
Server-safe.

### 3.12 SiteHeader: variants and the mega panel
- `variant`: `centre` (today's layout, the default) or `split` (the words right after the brand,
  the action on the right).
- An item with `menu` becomes a NavMenu: `menu: { columns: FooterColumn[]; feature?: ReactNode }`.
  The panel spans the full width under the header bar: link columns on the twelve-column grid and
  an optional picture card (a `MediaCard` or anything else) on the right.
- Under 1024px, in the full-screen sheet, a menu item is a row whose chevron opens its links in
  place. The picture card is not shown there.
- Unchanged: fixed, opaque, a 1px line, the same at every scroll depth; the action moves into the
  sheet under 640px.

### 3.13 SiteFooter, and Closing on top of it
- `SiteFooter`: the brand, `lede`, link `columns`, `copyright` and `legal`, as `Closing` has them
  today, as its own `<footer>`.
- `variant`:
  - `columns` (the default, today's look);
  - `dark`: the footer takes the package's dark roles (a scoped `.dark`), so it is dark on a light
    page; on a dark page it sits on `surface` with a 1px top line, a step apart from the page;
  - `visit`: an address set large, with directions and an hours slot beside it
    (`visit: { address; directions?: { label; href }; hours?: ReactNode }`).
- `Closing` renders its close row, then `SiteFooter` as the directory inside its own `<footer>`.
  Its props stay the same and add `footerVariant` and `visit`. Its `data-slot` names stay.

## 4. Architecture changes
- **New boundary edge:** `navigation → overlays/Drawer` (AppShell), beside the existing
  `navigation → overlays/Popover`. Recorded in ADR-009.
- **Disclosure in foundations**, so navigation and data can share it without importing each other.
- **AppHeader's menu button** reads a small context that AppShell provides. The context lives in
  `navigation/`, so nothing imports upward.
- **motion.css** adds: a disclosure panel opening (height and fade), the nav panel fading in, the
  chevrons turning. All of it rests under reduced motion and `data-motion="off"`.
- **No new colours.** The dark footer reuses the dark roles, so no new pair needs a contrast check.
- **Strings:** every default ("Skip to content", "Clear search", "Show details", "Show all",
  "Show less", "More in {label}", "Main", "Menu") is a prop, as in v1.
- **size-limit** gets two lines: "AppShell + AppHeader + SideNav" and "SiteHeader with a mega
  panel". The first-import budget (Button, TextField, Dialog: 45 kB) must not move; the
  whole-site budget may rise, with the reason in the pull request.

## 5. Quality gates
The v1 gates (spec section 6) apply to every new part:
- A keyboard test for every interactive part, and axe with no violations in light and dark.
- Stories with every state, light and dark side by side, clean in the a11y sweep.

Plus:
- An AppShell story of a dashboard page at 390, 1024 and 1440.
- A site page story with the mega header and each footer variant at 390, 820 and 1440.
- Every existing test passes unchanged (SiteHeader and Closing keep their props).

## 6. Not in wave 1
ActionBar, Toolbar, Stepper, class props for each slot of the site sections, an icon-only sidebar
rail, top-level links in AppHeader, nested child rows, column resizing, a table footer row. Waves 2
and 3 are as proposed on 2026-12-12.

## 7. Risks

| Risk | Mitigation |
|---|---|
| A wrapper `Row` that renders two React Aria rows may not build into the table's collection | The first task is a spike. Fallback: the page renders `<RowDetail>` after `<Row>` itself, same props |
| `NavigationTree` is new in 1.23 and may change in a minor | React Aria is already pinned to `~1.23`; tests check its attributes |
| Hover menus that open by accident or close too soon | 150ms to open, 300ms grace to close, fine pointers only; the toggle and keyboard always work |
| The Closing refactor moves the page geometry | Site tests and the page story compared at 390, 820 and 1440 before and after |
| Bundle growth | New size-limit lines; the first-import budget fixed |
| Column count for the spanning cell | Read from the table's state (`TableStateContext`); the spike confirms it |

## 8. Release
All changes add to the API; nothing is removed or renamed. One changeset, 0.2.0 (minor).
