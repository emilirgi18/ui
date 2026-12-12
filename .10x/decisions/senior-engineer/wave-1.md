# Senior Engineer: wave-1

**Date:** 2026-12-12

## Approach per task
- **0.1 Spike.** In a throwaway test: a `Row` wrapper returning a fragment of two RAC `Row`s inside
  a dynamic `TableBody`; check both render, keys stay unique, arrow keys move into the second, and
  `TableStateContext` gives `collection.columnCount`. Pass → preferred form; fail → `RowDetail`.
- **1.1 Disclosure.** RAC `Disclosure` > `Heading` (level prop) > `Button slot="trigger"` +
  `DisclosurePanel`. The chevron turns on `[data-expanded]`. `DisclosureGroup` passes through.
  SkipLink: a plain `<a>`, visually hidden until `:focus-visible` (no JS).
- **1.2 SearchField.** Same shape as TextField: RAC `SearchField` > Label + Group(icon, Input,
  clear Button) + description + FieldError. The clear button hides when empty (`[data-empty]`).
- **2.1 NavMenu.** RAC `Disclosure` with our own trigger row: a `Link` (the word) and a `Button
  slot="trigger"` (the chevron). Hover: `onPointerEnter`/`onPointerLeave` on the item, with
  `pointerType === 'mouse'`, timers in refs, cleared on unmount. Focus-out: `onBlur` on the item
  with `relatedTarget` outside → close. Escape: `onKeyDown` on the item → close, focus the toggle.
  Outside click: a document `pointerdown` listener while open.
- **2.2 SideNav.** `NavigationTree` with `selectedRoute={currentHref}`; recursive items render
  `NavigationTreeItem` with `href` for links and nested items for groups. Ancestors of the current
  href found by a walk over the data → `defaultExpandedKeys`. Sections → `NavigationTreeSection` +
  `NavigationTreeHeader`. Wrap in `<nav aria-label>`.
- **2.3 AppShell.** CSS grid (`lg:grid-cols-[256px_1fr]`), header spanning both. Under 1024 the
  side column is hidden and the same `nav` element renders inside a `Drawer side="left"` (`isOpen`
  from context). AppHeader renders an IconButton with `aria-expanded` and opens it.
- **3.1 Table.** Per the spike. `RowToggle` is an `IconButton`-style RAC `Button` in a cell (RAC
  moves focus into the cell's child with arrow keys).
- **3.2** TruncatedCell: `line-clamp-[n]` on an inner div; a `useLayoutEffect` + ResizeObserver
  sets `overflows` when `scrollHeight > clientHeight + 1`; the toggle shows when it overflows or
  is open. DescriptionList: `<dl>` of `<div>`s (valid HTML), grid from `sm`. EmptyState: Heading at a
  `headingLevel`, Text, an action slot.
- **4.1 SiteHeader.** Wide screens: items with `menu` render a NavMenu inside a NavMenuGroup; the
  panel is `absolute inset-x-0 top-full` under the fixed header (the header is its containing
  block). Sheet: the same NavMenu, with the panel in flow (a list of the columns' links).
  `split` moves the nav out of the centring classes.
- **4.2 SiteFooter.** Lift Closing's directory markup into SiteFooter (`as` internal: `footer` or
  `div`). Variants by `data-variant`; dark adds the `dark` class; its "step apart on a dark page"
  rule is in site.css.

## Tricky parts
- Two React Aria collections in one tree (NavigationTree inside Drawer) mount twice when the shell
  switches width: render the side nav once per layout (CSS hides one; the drawer one mounts only
  when open).
- `aria-controls` on RowToggle must point at an element that exists: set it only while open.
- NavMenu's hover timers vs. keyboard: a keyboard open is never closed by a pointer timer.
