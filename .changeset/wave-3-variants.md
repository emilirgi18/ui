---
'@emilirgi/ui': minor
---

Wave 3: looks and ready-made sections for apps. Every default keeps today's look.

- Cards: `Card` and `LinkCard` take `variant` (`outline`, `filled`, `raised`); new `CardHeader`,
  `CardFooter`, `StatCard`, `ProfileCard` (`stacked`, `row`), `SettingsCard` (with a `danger`
  tone) and `ListCard`.
- Side menu: `AppShell collapsible` folds the menu to a strip of icons (a button from 1024px; always
  the strip from 768 to 1023px), with `defaultCollapsed`, `collapsed`, `onCollapsedChange` and
  `navVariant="inset"`. `SideNav` takes `header`, `footer` and their compact forms for the strip.
- Pages: `PageHeader` (breadcrumbs, title, actions and sub-page tabs), `SettingsSection` and
  `SaveBar`.
- Smaller looks: `Tabs variant="pills"`, `Table density="compact"`, `EmptyState size` (`compact`,
  `default`, `page`).
- Fixed: a `SideNav` row with a badge is read "Orders 3", not "Orders3".
