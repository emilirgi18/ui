---
'@emilirgi/ui': minor
---

Wave 8: app data and input. New parts for files, tags, colours, steps, lists, trees and tables, a
sheet, a hover card, a toolbar that folds into a menu, a details panel beside the page, and an
adapter for React Hook Form. An app that upgrades and changes nothing looks and works the same.

- Input: `FileUpload` (pick or drop files, checked against types, size and count; it never sends
  them: they post with the form, or your code takes them from `onChange` and shows its progress
  through `status`), `TagInput`, and `ColorField` (`#rrggbb`, with swatches).
- Steps: `Wizard` (a step list, panels that all stay in the form, and Next that waits for your
  `onNext`) and `ProgressList` for steps that run by themselves.
- Data: `ListView`, `Tree` and `DataTable` (columns as data; sorting and search built in, or your
  server's with `manualSort` and `manualFilter`). With `onReorder` every row can be dragged, moved
  by keyboard, or moved from a menu its grip opens when pressed; `reorderItems` and `moveTreeItems`
  apply the move. With `height` only the rows in view are drawn; `onLoadMore` fetches the next ones.
- Overlays: `Sheet` (a phone's panel from any edge, with snap points and swipe to close) and
  `HoverCard` (more about a link, on hover or focus).
- `Toolbar` takes `overflow="menu"`: `ToolbarAction`s that don't fit move into a More menu.
- `AppShell` takes an `inspector`: a details panel beside the page from 1280px, resized by its edge
  (drag, keys, or a menu), and a sheet below 1280px; `InspectorButton` opens it. The app frame's
  code grows by about 8 kB.
- New entry `@emilirgi/ui/react-hook-form`: `FormField` for any part and ready-wired fields for the
  form parts. `react-hook-form` 7.55 or newer is an optional peer; the main entry doesn't need it.
- Content security policy: a few more inline styles from React Aria and the new parts (the README
  lists them), and `img-src blob:` for `FileUpload`'s opt-in `previews`.
