# Product Manager: wave-10

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-10-design.md` (approved 2026-12-21)

## Users
1. **A developer building a product's docs, help centre or updates pages** on any pipeline
   (Markdown, MDX, a CMS) and any search or status backend. They want parts that take their data,
   render on the server, and post plain forms with documented names.
2. **Readers:** on phones and desktops; keyboard, screen-reader and low-vision users who need to
   find a page, copy code, hear what a callout warns about, know whether a system is down without
   seeing colour, and keep their theme and cookie choices.

## User stories
- As a developer, I lay out 60 docs pages with a side navigation that marks the current page and
  folds on phones before any script.
- As a developer, I show code my build highlighted, with a Copy button, and warnings as callouts,
  from JSX or from Markdown's `> [!WARNING]`.
- As a developer, I send searches to my search page, and once the page runs, Ctrl+K shows results
  from my own search function as the reader types.
- As a developer, I learn which pages don't help: "Was this helpful?" posts `helpful` and `page`.
- As a developer, I publish my changelog and a status page from my own data.
- As a developer, I keep a reader's theme my way: in the browser (`onChange`) or on my server
  (`action`), or both (owner).
- As a developer, I link each page to its other languages, offer cookie settings by category, a
  share row, and structured data for search engines without hand-writing JSON-LD.
- As a reader with a screen reader, I hear "Copied", "12 results for glaze" and "Down" beside a
  system's name, never a colour alone.
- As a keyboard reader, I press `/`, type, arrow to a result and press Enter.
- As a reader on a slow phone, I can search, answer "Was this helpful?" and save cookie choices
  before the script arrives.

## Scope
In: the 16 parts and helpers of spec section 3, CookieBar's `settings` link, TagFilter's in-place
filtering, `data-theme="system"`. Out: spec section 6.

## Success criteria
- Each story above works in a story and a test; the forms post their documented fields before the
  script runs.
- No existing story changes its geometry; no existing test changes.
- `/site` stays under 120 kB (owner) on size-limit's reading.
- axe clean in light, dark and "system"; the browser sweeps clean at 320, 390 and 1440.
