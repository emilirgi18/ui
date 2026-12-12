# Product Manager: wave-1

**Date:** 2026-12-12 · **Spec:** `.10x/specs/2026-12-12-wave-1-design.md` (approved)

## Users
1. **Emil on a client dashboard:** wants the app frame (header, sidebar, drawer on a phone) and
   tables whose rows can show more, without writing focus or landmark code.
2. **Emil on a marketing site:** wants a second header layout, a mega panel, and footers that work
   without the closing section.

## User stories
- As a developer on a client dashboard, I wrap my pages in `AppShell` with an `AppHeader` and a
  `SideNav` from data, and get a skip link, a main landmark, the current page marked, and a
  drawer on phones.
- As a keyboard user, I open a group in the sidebar with the arrow keys, open a site menu panel
  with its toggle, and close either with Escape without losing my place.
- As a developer, I give a table row a `detail` and the reader can open it under the row.
- As a reader of a dense table, I see two lines of a long note and can show the rest.
- As a developer on a site, I pick `split` or `centre` for the header and `columns`, `dark` or
  `visit` for the footer.

## Scope
- **In wave 1:** the 13 items in spec section 3, exactly.
- **Out:** the spec's section 6 list (ActionBar, Toolbar, Stepper, slot classes, sidebar rail,
  AppHeader links, nested child rows, column resizing, table footer row).

## Success criteria
| Criterion | Measure |
|---|---|
| Accessible | 0 axe violations light and dark for every new story; a keyboard test per interactive part |
| Compatible | Every v1 test passes unchanged; SiteHeader and Closing props unchanged |
| Light | First-import budget (45 kB) unchanged; new size-limit lines for the shell and the mega header |
| Usable | An AppShell story of a dashboard at 390, 1024 and 1440 that a keyboard can drive end to end |
