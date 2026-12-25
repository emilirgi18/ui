# ADR-026: Server-passable props and FileUpload's native input before the script

**Status:** Accepted
**Date:** 2026-12-25
**Feature:** wave-14
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 13's recipes are server pages. They hit four kinds of gap:
- **A function prop on a client part.** Pagination's `href` and `labels.page` cannot be passed from
  a server page.
- **A form part that fails without a script.** FileUpload's Choose button is React Aria's, and its
  named input is hidden. When required, that input stopped the form without a word.
- **Missing props.** Slider has no `name`, ContactForm no `encType`, PeopleRow needs a photograph,
  LogoRow needs an image, and `titleLevel` stops at 3.
- **Placement.** Nothing puts a breadcrumb trail below the fixed header.

## Decision
- **Function props also take a string pattern** with `{page}`. Strings cross the server and client
  boundary; functions stay for client use. This applies to Pagination's `href` and `labels.page`.
- **FileUpload with `name` renders its named native input as the field until hydrated**
  (`useHydrated`). It is the same element after hydration, so a file picked early stays: it is read
  once on hydration and becomes the first pick. The drop zone renders only once hydrated, so the
  server HTML carries no React Aria `style` attribute for it. Without `name`, nothing changes.
- **Additions only.** Slider and RangeSlider take `name`, ContactForm takes `encType`, PeopleRow's
  `photo` and LogoRow's `logo` become optional, and `titleLevel` takes 2. NotFound keeps its default.
- **`initials` moves to `lib/initials.ts`.** Avatar re-exports it, so a server-safe part can use it
  without importing a client module.
- **`PageTop` is a server-safe site part.** It is the hero's top room as padding (`--nav`,
  `--announce`, `--hgap`), with an optional `trail` drawn with Breadcrumbs.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A `<noscript>` input inside FileUpload | No switch at hydration | Two entries under one name; a `required` one blocks a send from a browser with a script turned off part-way | The recipe showed the two entries |
| Keep the drop zone before the script, beside the native input | No layout change at hydration | Two controls for one field, one of them dead | One field at a time |
| Pagination `hrefTemplate` as a separate prop | No union type | Two props for one thing | A union is plain to read |
| A `trail` prop on every content header | Fewer parts | Seven headers change | One part, placed by the page |

## Consequences
### Positive
- Each recipe's workaround becomes one prop. Server pages pass plain strings. One `cv` entry posts.
### Negative
- FileUpload's look changes at hydration (native input, then the drop zone), as the calendars do.
- The app set grows; its size line moves with the owner told.
### Risks
- A file picked before the script must survive hydration: a hydration test covers it.

## Dependencies
- ADR-017 and ADR-018 (render after hydration); the before-the-script fixes of waves 9 to 11.
