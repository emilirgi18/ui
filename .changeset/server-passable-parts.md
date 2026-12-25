---
'@emilirgi/ui': minor
---

Parts a server page can use as they are:

- **Pagination**: `href` also takes a pattern with `{page}` (`/search?q=tea&page={page}`), and
  `labels.page` takes `Page {page}`, so a Server Component can pass them. `page` and `totalPages` are
  kept to whole pages that exist, so a page number from a URL (NaN, -3, 2.5, 999) is safe.
- **PeopleRow**: `photo` is optional. With no photographs in the row, each person is their initials
  in a circle beside the name and role (four across from 1024px, or from 1280px with bios); where only
  some have one, the others get a 4:5 initials tile.
  The initials come from `name`, or from `initials` when the name is not plain text.
- **LogoRow**: `logo` is optional; without it the company's name is set as text in its cell.
- **`titleLevel` 2** on FeatureGrid, FeatureRows, Steps, FAQ, Pricing, MediaCard and PeopleRow, for
  cards straight under the page's h1.
- **PageTop** (new, `/site`, server-safe): the top of a page without a hero, clear of the fixed header
  with the hero's top room, then a breadcrumb `trail` (the last item unlinked) and its `children`.
  The trail is plain links with Breadcrumbs' look, so it sends no script.
- `initials` moves to a server-safe module; `Avatar` still exports it.
