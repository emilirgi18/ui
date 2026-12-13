# Senior Engineer: wave-3

**Date:** 2026-12-13

## Approach per batch
- **T0.2 spike:** a scratch test and a scratch story. TooltipTrigger needs a focusable child built
  with React Aria's focus hooks; NavigationTree's item link is one (wave 1 uses RAC `Link` inside
  the item). Check hover and keyboard focus open it, and that the link's name is unchanged.
  Check `transition: grid-template-columns` in Chromium. Check `[--card-pad:1.5rem]` classes reach
  a child's `calc(-1 * var(--card-pad))`.
- **Cards:** `PADDING` becomes classes that set `--card-pad` and `p-(--card-pad)`; `none` sets 0.
  CardFooter: `-mx-(--card-pad) -mb-(--card-pad) px-(--card-pad) py-4 border-t`; first child of
  Card's flow needs no special case. Looks via a small `cva` (as Badge). LinkCard shares the look
  classes; motion.css keys hover on `[data-slot=card][data-variant=…]`.
- **Ready-made cards:** compose, don't restyle: `Stat` inside `Card`, `Avatar` sizes as they are.
  ListCard's row link is a tiny client module (`ListCardRow.tsx`) so `ListCard.tsx` stays
  server-safe; check-dist's lists get the new modules.
- **Tabs pills:** a context from `Tabs` (as Toolbar's direction context in wave 2) gives TabList
  and Tab the variant; pills drop the list's line and the `after:` bar.
- **Table density:** Table already has contexts; add `density` and read it in Column and Cell
  classes. RowToggle keeps `pointer-coarse:` 44px.
- **AppShell:** `useControlledState` from React Stately (already a dependency of RAC) for
  `collapsed`. Grid classes from data attributes on the shell root (`data-collapsible`,
  `data-collapsed`), so CSS picks columns per width. The toggle: our `IconButton` at the column's
  foot.
- **`nav-strip` variant (tokens.css):** two selectors, one per media range, matching an element
  inside `[data-slot=app-sidebar][data-collapsible]` (768–1023) or `[data-collapsed]` (1024+).
- **SideNav strip:** labels get `nav-strip:sr-only`; icons centre; nested groups `nav-strip:hidden`;
  sections' headers become a line. Tooltip only in sidebar placement and while the strip shows.
- **PageHeader:** tab row is a `<nav>` with a `<ul>` of RAC `Link`s, underline look borrowed from
  Tab's classes (a shared `tabLook` in `navigation`). Scroll the current tab into view on mount
  with `scrollIntoView({ block: 'nearest', inline: 'nearest' })` inside the row only.
- **SaveBar:** sticky `bottom-(--bottom-nav,0px)`; AppShell sets `--bottom-nav` on its root under
  768px when it has a `bottomNav`. Announce through a visually hidden `role="status"` whose text
  is set once when `dirty` turns true.

## Tricky parts
- Tooltip in the tree (spike). The strip's first paint (CSS only). SaveBar's announcement firing
  once, not on every render.
