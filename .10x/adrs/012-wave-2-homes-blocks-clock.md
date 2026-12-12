# ADR-012: Wave 2 homes, page blocks inside Section, and the palette and clock rules

**Status:** Accepted
**Date:** 2026-12-12
**Feature:** wave-2
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 2 adds 27 parts (spec `2026-12-12-wave-2-design.md`). They need homes that keep the layer
rule of ADR-009 (component folders import `foundations` and `lib` only, plus
`forms|navigation → overlays/Popover` and `navigation → overlays/Drawer`). That rule is checked
only in review today. Three of the parts raise questions of their own: the 12 page blocks could be
whole sections or content inside one; CommandPalette listens for a key on the whole document; and
Hours shows a status that depends on the clock and on the venue's time zone.

## Decision
1. **Homes.** `foundations`: Kbd, ToggleButton, Toolbar. `forms`: ComboBox, NumberField, Slider,
   RangeSlider, SegmentedControl. `overlays`: CommandPalette. `navigation`: BottomNav (and
   AppShell's `bottomNav` slot). `data`: Stat, TagGroup, TableFooter (in `Table.tsx`). `feedback`:
   Meter. `site`: ActionBar and the 12 blocks.
2. **No new import edge.** `overlays/styles` counts as part of the Popover edge (Select already
   uses it; ComboBox does the same). CommandPalette draws its own input, so `overlays` never
   imports `forms`. BottomNav draws its own count, so `navigation` never imports `data/Badge`.
3. **The import rule becomes a lint rule.** `eslint.config.js` gets `no-restricted-imports` per
   component folder, allowing only the edges above. A fourth edge still needs its own ADR.
4. **Page blocks are content inside a `Section`.** A block renders no `<section>` and no h2; its
   headings start at h3 (`titleLevel` 3 or 4). The page keeps its ids, `SectionHead`, screen
   heights and grounds.
5. **CommandPalette's shortcut.** While mounted, one `keydown` listener on `document`: ⌘ on Apple
   platforms (checked in the browser), Ctrl elsewhere. It calls `preventDefault` (browsers use
   Ctrl+K for their own search) and does nothing while focus is inside another open dialog.
   `shortcut={null}` removes the listener. The trigger shows the platform's key after it mounts.
6. **Hours' clock.** The week renders on the server. Today's mark and the status line render only
   on the client, after mount (`useSyncExternalStore` with a minute clock and a `null` server
   snapshot), so a static or cached page is never wrong and hydration never mismatches. The
   status is worked out in the venue's `timeZone` with `Intl.DateTimeFormat`, on wall-clock time,
   in a pure module (`site/hours.ts`, server-safe) tested with fixed clocks.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Blocks as whole sections (each renders `<section>` and its SectionHead from props) | Fewer lines per page | Copies Section's props into 12 parts; takes ids, headings and screen heights away from the page | The page already has `Section`; one frame, many contents |
| CommandPalette in `navigation` | It moves between pages | Runs actions too; would need `navigation → overlays/Dialog`, a new edge | It is an overlay |
| CommandPalette reuses `SearchField` | One search input look | A new `overlays → forms` edge; the palette's input has no border or label row anyway | Its own input is a few lines |
| Detect the platform's key on the server (user agent) | Right key in the first HTML | No user agent in static builds; mismatches on hydration | The trigger updates after mount instead |
| Hours' status on the server | Shows with JavaScript off | Wrong on cached or static pages; hydration mismatch with the visitor's clock | Status needs the clock at view time |
| Keep the import rule in review only | Nothing to set up | 27 new files; a slip is easy and silent | A lint rule is a few lines |

## Consequences
### Positive
- The layer rule holds without anyone remembering it.
- Blocks compose with every Section option (screens, split, ground) without new props.
- Hours never shows a wrong "Open now" from a cached page.
### Negative
- A page writes `<Section><SectionHead/><Pricing/></Section>` rather than one component.
- With JavaScript off, Hours shows the week but no status; the palette needs JavaScript (as every
  React Aria part does).
- BottomNav's count pill duplicates a few classes of Badge.
### Risks
- A document-level listener can clash with a page's own ⌘K: the `shortcut` prop changes or
  removes it.
- Time zone data comes from the browser's `Intl`; very old browsers may lack a zone. Docs name
  the supported browsers (those of React 19).

## Dependencies
- ADR-009 (layer rule and edges), unchanged except that it is now enforced by lint.
- ADR-001 (behaviour from React Aria) and ADR-004 (motion in our own CSS).
