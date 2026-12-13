# SDE: wave-3

**Date:** 2026-12-13 · **Branch:** `wave-3`

## W0
- **T0.1:** the lint rule allows `navigation → overlays/Tooltip.js` (ADR-013). `currentItemId`
  moved to `navigation/current.ts`; BottomNav imports it and re-exports it, so its tests and any
  import from the module keep working.
- **T0.2 spike** (scratch tests, deleted):
  | Question | Answer |
  |---|---|
  | `TooltipTrigger` around the tree item's `Link` | Keyboard focus opens it, the link keeps its name and `aria-current`. But a group row (no `href`) takes focus on the row itself, so a trigger inside it never opens |
  | One tooltip for the whole strip | Works: a standalone `Tooltip` anchored (`triggerRef`) to whichever row is hovered or focused, found by delegation on the `<nav>` (`focus`, `pointerover`, Escape). Link rows and group rows alike; no `aria-describedby` (the name is already in the row) |
  | Standalone `Tooltip` in React Aria 1.23 | Crashes outside `TooltipTrigger`: its inner part reads the trigger's state from context even when `isOpen` is passed. Workaround: provide `TooltipTriggerStateContext` (public export) with our own four-member state. It goes into an `AnchoredTooltip` in `overlays/Tooltip.tsx`, so `navigation` still imports only `Tooltip.js`; a test pins it |
  | Column width transition, card padding variable | CSS only; checked in Chromium when built (W1, W3) |
- **Decision from the spike:** the strip uses one `AnchoredTooltip` (hover after 300ms, keyboard
  focus at once, Escape and leaving close it) instead of a trigger per item. The fallback in the
  spec (a trigger around the icon only) is not needed.

## W1 (built)
- `Card` and `LinkCard` take `variant` (`outline` default, `filled`, `raised`); `padding` now sets
  `--card-pad` by a class and pads with it, so `CardHeader`, `CardFooter` and ListCard's rows line
  up at every size (checked in Chromium: the footer runs to the border at sm, md and lg).
- `StatCard`, `ProfileCard` (`stacked`, `row`), `SettingsCard`, `ListCard`; ListCard's row link is
  a client module (`ListCardRow.tsx`) so `ListCard.tsx` stays server-safe.
  - **Deviation:** a linked card's hover keeps today's lift and shadow in every look; `filled`
    shows a stronger line on hover instead of a darker ground (no token sits between `surface-2`
    and `line` for text).
  - ~~A danger `SettingsCard` always sits on the surface ground~~: superseded in W5, where the
    filled look got a fixed base and the danger card takes every look again.
  - **Added:** the four ready-made cards take `padding`, as Card does.

## W2 (built)
- `Tabs variant="pills"`: a context from `Tabs` gives `TabList` and `Tab` the look; pills drop the
  list's line and the bar, and the chosen tab sits on `surface-2` (36px, 44px on touch).
- `Table density="compact"`: the table carries `data-density`; header 36px, cells 8px (checked in
  Chromium: header 36px and rows 43px, against 44px and 51px at the default).
- `EmptyState size`: `compact` (in a card or table: small icon, small text), `default` (today's),
  `page` (fills most of the main area, the heading at h3 size).

## W3 (built)
- `AppShell` takes `collapsible`, `defaultCollapsed`, `collapsed`, `onCollapsedChange`,
  `navVariant` (`plain`, `inset`), `collapseLabel`, `expandLabel`. The root and the sidebar carry
  `data-collapsible` and `data-collapsed`; the column's width is a variable (`--side-w`), moving
  in 200ms (motion.css, off under reduced motion and `data-motion="off"`). Without `collapsible`
  the classes are today's.
- The `nav-strip` variant (tokens.css) matches inside a collapsible sidebar at 768–1023px or a
  collapsed one from 1024px. `AppSidebarContext` (the placement context of ADR-013) wraps only the
  sidebar column and tells SideNav whether the strip shows, read from `matchMedia` in the browser.
- `SideNav`: `header`, `headerCompact`, `footer`, `footerCompact` (`side-nav-header`,
  `side-nav-footer`); the footer sits at the foot (`mt-auto`). In the strip: labels visually
  hidden, a letter tile for items without an icon, the badge as a dot (its words stay in the
  name), section titles as lines, nested items gone (the tree gets no expanded keys there), a
  parent of the current page marked. A group pressed in the strip asks for the full menu with the
  group open (unfolds from 1024px, opens the drawer at 768–1023px).
- One `AnchoredTooltip` (overlays, not exported from the package) names the row under the pointer
  (after 300ms) or the keyboard focus (at once), to the right; Escape, leaving or a press hides it.
  Escape is caught in the capture phase: the tree stops it from bubbling.
- Checked in Chromium: 1280 full and folded (the column ends at 64px; transition set to
  `grid-template-columns 0.2s`); tooltip after the wait, 13px right of the row, centred; 900 inset
  strip (64px panel 8px from the edges, no fold button, the header's menu button shown); 375 as
  before (no sidebar, main full width, no sideways scroll).
- **Fixed in passing:** a row's name ran its label and badge together ("Orders3"); a space between
  them now gives "Orders 3" (flex layout ignores it).
- **Size:** the app frame is 62.85 kB of its 65 kB budget (Tooltip's code, as ADR-013 expected).

## W4 (built)
- `PageHeader` (navigation, client): breadcrumbs, title (h1 by default, at h2 size), description,
  actions that wrap under the title on a phone, and `tabs` as RAC links in a `<nav>` named
  "Sections of this page". The current tab comes from `currentItemId` (longest path match) with
  `aria-current="page"`; a count shows as a pill and is read ", 4 items". On mount the row scrolls
  itself (only the row, never the page) to bring the current tab into view.
  - **Changed:** the default count words say "1 item" for one (the spec's "{count} items" read
    "1 items" in Chromium).
- `SettingsSection` (forms, server-safe): a `<section>` with a required `id` (its heading gets
  `${id}-title` and names the region; a server-safe part can't call `useId`). Title in the left
  third from 1024px; a line between sections.
- `SaveBar` (forms, server-safe by check-dist's rule: it only renders Button): hidden with the
  `hidden` attribute while clean (out of the page and the tab order, so `inert` is implied); a
  `role="status"` region outside it says the message once as `dirty` turns true. Save submits
  `formId` or calls `onSave`; `isSaving` shows Save pending and disables Discard. Sticky at
  `--bottom-nav` + 16px; AppShell sets `--bottom-nav` under 768px when it has a `bottomNav`. It
  rises in over 200ms (motion.css).
- Checked in Chromium at 375: the tab row scrolls with the current tab in view and nothing
  overflows the page; the bar appears with "Unsaved changes" announced, `ui-rise-in` running, and
  it sits 16px above the BottomNav once the rise ends.

## W5 (release prep)
- **Server render:** a wave 3 block in `lib/server-render.test.tsx`: every new part renders, adds
  no inline style (only wave 1's tree and table levels appear), writes no runnable `javascript:`
  URL (every new link prop fed one), a folded menu is right in the first HTML (`data-collapsed`,
  "Expand menu", no tooltip), a clean SaveBar is `hidden` with an empty status.
- **The a11y sweep caught one failure:** a `filled` StatCard's green change text, 4.34:1 in light.
  `surface-2` is a translucent tint, so the ground depended on what lay under the card: on the page
  in light, success, warning and action text fell under 4.5:1; on a surface panel in dark, danger
  and action did.
  - **Fix:** the `filled` look paints its tint on a fixed base, `surface` in light and `bg` in
    dark. The contrast checker gained pairs for one mode only (`checkMode(vars, mode)`; the CLI
    and tests pass the mode) and checks ink, muted, action and the four status colours in a filled
    card in each mode: all pass (lowest 4.54:1). The danger `SettingsCard` exception from W1 is
    gone.
  - In light the filled card is a little lighter than before; it still reads as tinted against
    the page (checked in Chromium). Dark is unchanged on the page.
- **README:** the new parts in the component table; "A menu that folds to icons" (with the cookie
  advice), "A page's header and a settings page", a "Looks" table; motion lists the menu and
  SaveBar. Fixed a broken code fence in the app frame section (the CommandPalette example ran into
  the next paragraph).
- **Budgets:** ready-made cards 20.84 kB (limit 24 kB), PageHeader + SettingsSection + SaveBar
  22.56 kB (limit 26 kB). **Changeset:** minor (0.3.0).
- **Geometry against `main`:** both Storybooks built and served side by side; all 74 existing
  stories at 390, 820 and 1440. One real change found: SideNav's box filled the sidebar column in
  every app (the `min-h-full` meant for the footer). Now it fills the column only with a footer;
  test added.
- **Ring sweep:** every new control in 11 stories draws its ring.
- The strip tooltip's hover timer is cleared on unmount.

## Tech debt
- The app frame budget has 2.19 kB left (62.81 of 65 kB).
- `AnchoredTooltip` works around React Aria 1.23's standalone Tooltip by providing its trigger
  state; recheck when React Aria is upgraded (a test pins it).
- A group pressed in the tablet strip opens the drawer without opening that group in it.
