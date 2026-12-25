# ADR-025: The dark theme's ground from the owner's old site

**Status:** Accepted (supersedes the dark values of ADR-003; the rest of ADR-003 stands)
**Date:** 2026-12-25
**Feature:** wave-14
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
ADR-003 built dark mode on the slate scale: a blue-tinted ground (`#0f172a`) and surface
(`#1e293b`). The owner wants the dark ground of their old website, old.irgi.eu: `#202023`, white
text, the same orange. That site has one raised element, a quote card in `#404040`. In the package,
cards, menus, dialogs and every form field sit on the raised surface.

## Decision
- `bg` `#202023`. `surface` `#2a2a2e`: one quiet step in the same hue (the owner's choice over the
  old card's `#404040`).
- The rest of the dark ramp is neutral in the same family:
  - `ink` and `tile` are `#f4f4f5`;
  - the translucent roles (`surface-2`, `line`, `line-strong`, the overlay ring) use `#f4f4f5` at
    the strengths they had;
  - `muted` is a neutral grey at 4.5:1 on every ground;
  - the inks on filled colours are `#202023`;
  - the scrim is near-black.
- The chart greys follow, and the chart palette is validated again on the new grounds.
- The orange action and the whole light theme are unchanged. `data-theme="system"` repeats the
  `.dark` values.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| The old site's `#404040` as `surface` | Exactly the old site | Fields and cards become light slabs; menus on cards lose a step | The owner chose the quiet step |
| Only `bg` changes, slate elsewhere | Smallest change | A blue-grey surface on a neutral ground reads as two palettes | One family is the point |
| A brand override in the README instead | No package change | Every site would paste it | The owner wants it as the package's dark |

## Consequences
### Positive
- Dark mode matches the owner's own site, in one neutral family.
### Negative
- Every dark screenshot changes. Geometry does not, since colour only.
### Risks
- Contrast: the tokens are checked by `npm run contrast`, and the chart colours by the validator.

## Dependencies
- ADR-003 (role tokens), ADR-021 (`data-theme="system"`), ADR-023 (chart colour slots).
