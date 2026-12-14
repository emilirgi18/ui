# ADR-014: Wave 4 brand ground scope, the see-through header, and the announcement bar's offset

**Status:** Accepted
**Date:** 2026-12-14
**Feature:** wave-4
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 4 (spec `2026-12-14-wave-4-design.md`) adds site-side variants. Three need a structural
decision: how parts sit on the brand colour (Closing, ActionBand, AnnouncementBar) without every
button, link and field on them needing a brand look of its own; how the header goes from
see-through over the hero photo to solid as the visitor scrolls, readable on any photo and right
in server HTML; and how a fixed announcement bar above the fixed header moves the header and the
page down without measuring anything.

Two facts shape the answers. Role colours are plain custom properties, and a custom property
inherits its computed value: a scope that sets `--color-action` to the brand's ink cannot then read
the brand's colour from `--color-action` on the same element. And `--color-focus` already shows the
pattern for a value derived from `action`: it is declared on `:root` and re-declared on `.dark`.

## Decision
1. **The brand ground is a colour scope, `.ground-brand`, in `tokens.css`.** `:root` and `.dark`
   capture the brand's two colours as `--ground-brand: var(--color-action)` and
   `--ground-brand-ink: var(--color-action-ink)` (re-declared on `.dark`, as `--color-focus` is).
   Inside the scope: `bg` and `surface` are `--ground-brand`; `ink`, `muted`, `line-strong`, the
   status colours and `focus` are `--ground-brand-ink`; `action` and `action-ink` swap; `line` and
   `surface-2` are the ink at 25% and 12%. Every pair in it is the main button's pair (action-ink
   on action, checked at 4.5:1 in both modes), so a brand that passes `ui-contrast` passes on its
   own ground. A brand that sets `action` on a wrapper instead of `:root` sets `--ground-brand` there
   too (README).
2. **The header's see-through state is CSS.** `SiteHeader over` adds `data-over`. From 1024px, when
   the page has a photo hero (`:root:has([data-hero='photo'])`) and inside `@supports
   (animation-timeline: scroll())`, a scroll-driven animation on the root scroller runs from
   see-through to the header's own solid look over the 80px before the hero's bottom passes under
   the header (`animation-fill-mode: both`). See-through: no ground and no hairline, and the tokens
   inside set to `--color-over-ink` (text, muted, focus). The ground and hairline fade; the tokens
   switch at the range's midpoint (custom properties animate discretely). Solid whenever a menu
   panel is open (`:has([data-slot='nav-menu-panel']:not([hidden]))`). Without support, without a
   photo hero or under 1024px the rule never applies and the header is today's.
3. **The header carries the fade.** An `over` header draws a fade (`--color-over-fade`, the same
   in both modes) in its own `::before`, fixed with it: full strength to its bottom edge, then to
   nothing by one more header height; it fades out as the ground fades in. (Amended in the W0
   spike: a fade on the photo scrolled away from under the words.) Two new tokens:
   `--color-over-ink: #ffffff` and `--color-over-fade: rgb(2 6 23 / 0.6)`; the contrast checker
   pairs them over white (5.4:1).
4. **`--announce` is the bar's offset.** `:root:has([data-slot='announcement-bar'])` sets
   `--announce: 40px` (0 by default). The header's top, the phone sheet's top, the photo hero's
   band and every hero's top padding add it. The bar is fixed above the header, one line tall.
5. **Heroes are parts with one marker.** Every hero is `section.hero` with `data-slot="hero"` and
   `data-hero` (`photo`, `split`, `centred`), and its words in `data-slot="hero-text"` (so the
   entrance in motion.css applies). New layouts are new parts, new looks props (ADR-013).
6. **Video plays on a press.** `VideoFrame` renders the poster and a play button; the video loads
   and plays on the press. `loop` (muted, no sound) starts from an effect only when motion is
   allowed, and always has a pause button.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A script watches the hero (IntersectionObserver) and toggles `data-solid` | Every browser | Server HTML must guess: solid flashes to see-through on load, or see-through stays unreadable without the script | The owner chose no flash; CSS needs no script |
| Brand colours per part (`Closing brandColour`, button `tone="on-brand"`) | Explicit | Every control on a band needs its own look; misses whatever the app puts there | One scope covers every part, ours and the app's |
| A separate brand token pair (`--color-brand`, `--color-brand-ink`) | Independent of the button colour | One more pair for every brand to set and check; most brands' band is their button colour | The scope captures `action`; an app can still override `--ground-brand` |
| Measure the announcement bar with a script | Any height | Layout shift on load; server HTML wrong | A fixed one-line height and `:has` need no script |
| The bar inside the header (taller `--nav`) | One fixed element | `--nav` drives every section's geometry; the header's height would change everywhere | A separate offset leaves `--nav` alone |

## Consequences

### Positive
- Anything inside `.ground-brand` (an app's own form, a link) is right without extra props.
- The header's state is right before any script runs; no layout shift, no flash.
- No new dependency, no new import edge.

### Negative
- Two new public tokens (`over-ink`, `over-fade`) and two captured variables (`--ground-brand`,
  `--ground-brand-ink`).
- Status colours on the brand ground lose their hue (they read as ink); messages there carry
  words, never colour alone.
- The see-through header needs a photo hero first on the page and a browser with scroll-driven
  animations; elsewhere it is solid (by design).

### Risks
- Scroll-driven ranges with viewport units: checked in Chromium in the spike; MDN support confirmed
  there (reported Baseline since Firefox 159).
- The announcement bar's one line clamps long text: the docs ask for under 60 characters.

## Dependencies
- ADR-003 (role tokens, `.dark`), ADR-004 (motion in our own CSS), ADR-012 (site homes), ADR-013
  (looks as props, layouts as parts).
- Constrains waves 5 and 6: a part on the brand colour uses `.ground-brand`; a hero is
  `section.hero` with `data-hero`.
