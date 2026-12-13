# ADR-013: Wave 3 looks as props, layouts as parts, and the side menu's icon strip

**Status:** Accepted
**Date:** 2026-12-13
**Feature:** wave-3
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 3 (spec `2026-12-13-wave-3-design.md`) gives app parts variants: card looks, tab looks, table
density, empty-state sizes, ready-made cards, a page header, a settings layout, a save bar and a
side menu that folds to a strip of icons. Three things need deciding: when a variant is a prop and
when it is a part; how the strip shows the right state in server HTML at every width while the
same `nav` node also renders in the drawer; and how the strip names its icons, which needs a
tooltip that ADR-012's import edges do not allow from `navigation`.

## Decision
1. **Looks are props; layouts are parts.** A change of ground, line, shadow, spacing or size is a
   small union prop with today's look as its default (`Card variant`, `Tabs variant`, `Table
   density`, `EmptyState size`, `AppShell navVariant`). A different arrangement of content is a
   named part built from existing ones (`StatCard`, `ProfileCard`, `SettingsCard`, `ListCard`,
   `PageHeader`, `SettingsSection`, `SaveBar`). The root carries `data-variant`, `data-density` or
   `data-size` so apps can target a look in CSS.
2. **One new import edge: `navigation → overlays/Tooltip.js`.** The strip's names show in our
   Tooltip, in a portal, so the menu's scroll area cannot clip them. The lint rule lists it.
3. **The strip is CSS.** AppShell's sidebar column carries `data-collapsible` and
   `data-collapsed`. A `nav-strip` variant in `tokens.css` matches "inside a collapsible sidebar
   from 768 to 1023px, or a collapsed one from 1024px", and SideNav styles its strip with it
   (names visually hidden, icons centred, section titles as lines). Server HTML is right at every
   width; nothing waits for JavaScript but the tooltips, which turn on when the strip shows
   (a media query and the state, read in the browser).
4. **Only the sidebar's copy folds.** AppShell provides a placement context around its sidebar
   column; the drawer's copy has none and always renders the full menu.
5. **Collapsed state lives in AppShell** (`collapsible`, `defaultCollapsed`, `collapsed`,
   `onCollapsedChange`), shared through `AppShellContext`. The package stores nothing; the README
   advises a cookie so server HTML matches.
6. **No inline styles for the new parts.** Card's padding reaches CardHeader and CardFooter as a
   CSS variable set by a class (`[--card-pad:…]`), not a `style` attribute, so the CSP list does
   not grow. SaveBar reads BottomNav's height from a variable AppShell sets the same way.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Every variant as a prop (`Card kind="stat"`) | One import | Props that only apply to one kind; types grow unions of unions | Layouts that change structure read better as parts |
| Every variant as a part (`FilledCard`) | Simple props | A part per look multiplies with every new part; apps can't switch looks from data | Looks are a value, not a component |
| The strip's names as a CSS label beside the icon | No new edge; server-rendered | Clipped by the menu's `overflow-y: auto`; no delay or positioning | The menu scrolls; a portal is needed |
| The strip decided in JavaScript (a media-query hook) | Simpler classes | Wrong width in server HTML; a jump on load | CSS knows the width before the page runs |
| The package remembers the state (`localStorage`) | Works with no app code | Storage in the package (security principle); a flash on load, as the server cannot read it | The app owns persistence; a cookie avoids the flash |

## Consequences
### Positive
- Upgrading changes nothing visible; every new look is opt-in.
- The strip renders correctly before hydration at every width.
- Apps can style for the strip with the same `nav-strip` variant.
### Negative
- SideNav carries strip classes on every item, unused when the shell is not collapsible.
- The app frame budget grows by Tooltip's code.
### Risks
- Tooltip around a NavigationTree item's link may not get its focus and hover events: a spike
  first; fallback, the tooltip wraps the icon only.
- `grid-template-columns` transitions are recent in browsers: without them the width switches at
  once, which is acceptable.

## Dependencies
- ADR-009 and ADR-012 (layer rule, now with a fourth edge), ADR-004 (motion in our own CSS),
  ADR-003 (role tokens; no new colour).
