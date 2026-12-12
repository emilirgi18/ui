# @emilirgi/ui

## 0.1.0

### Minor Changes

- 0261649: First release: foundations, forms, overlays, navigation, feedback (with our own toast region) and data
  display on React Aria, plus page sections in `@emilirgi/ui/site`. Role-colour tokens for any brand in
  light and dark, a contrast checker (`ui-contrast`), and motion in one stylesheet with reduced-motion
  and `data-motion="off"` support.
- 433bf4e: App frame and things that open in place: `AppShell`, `AppHeader`, `SideNav` (on React Aria's
  NavigationTree), `NavMenu`, `Disclosure` and `DisclosureGroup`, `SkipLink`, `SearchField`,
  `DescriptionList`, `EmptyState`, and table rows that open a detail row (`Row detail` with `RowToggle`)
  or fold long text (`TruncatedCell`). In `@emilirgi/ui/site`: `SiteHeader` gets a `split` variant and
  words that open a panel of links, and the new `SiteFooter` (columns, dark, visit) is what `Closing`
  now uses. Nothing is renamed or removed.
