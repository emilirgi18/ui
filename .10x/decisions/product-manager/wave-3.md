# Product Manager: wave-3

**Date:** 2026-12-13 · **Spec:** `.10x/specs/2026-12-13-wave-3-design.md` (approved)

## Users
1. **A developer on a client dashboard:** wants cards that differ by role (a figure, a person, a
   setting, a short list), a side menu that folds to icons to give tables room, a standard page
   top, and a settings page that does not lose unsaved work.
2. **The dashboard's users:** keyboard, screen-reader and touch users who need the folded menu
   named, the save bar announced, and nothing hidden under a fixed bar.

## User stories
- As a developer, I set `variant="filled"` or `"raised"` on a `Card` and use `CardHeader` and
  `CardFooter` instead of laying out a card's top and foot by hand.
- As a developer, I drop `StatCard`s in a `Grid` for a row of figures, and a `ListCard` for "recent
  orders" with "See all".
- As a user on a laptop, I collapse the side menu to icons; hovering or tabbing to an icon shows
  its name; the menu stays collapsed until I expand it.
- As a tablet user, the menu shows as icons beside the page instead of disappearing.
- As a developer, `PageHeader` gives every page the same breadcrumbs, title, actions and sub-page
  tabs.
- As a user on a settings page, a bar tells me I have unsaved changes and keeps Save in reach.

## Scope
- **In wave 3:** the 14 items in spec section 3, exactly.
- **Out:** spec section 6 (the site-side variants next; then dates, file upload, TagInput, the form
  adapter, Stepper, column resizing, ListView, Tree, DataTable; the "not planned" list; charts for
  now).

## Success criteria
| Criterion | Measure |
|---|---|
| Unchanged by default | Every existing test passes unchanged; AppShell, Card, Tabs, Table and EmptyState stories keep their geometry at 390, 820 and 1440 |
| Accessible | 0 axe violations light and dark for every new story; keyboard tests for the strip, PageHeader's tabs and SaveBar; a visible focus ring on every new control |
| Server-ready | Every new part renders to a string; seven new server-safe modules carry no `"use client"`; no flash when `collapsed` comes from the server |
| Light | First-import budget (45 kB) unchanged; the app frame budget's rise (Tooltip) justified |
| Phones | PageHeader, ListCard and SettingsSection with SaveBar over BottomNav at 390 with no sideways scroll |
