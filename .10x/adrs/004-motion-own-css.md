# ADR-004: Motion in the package's own CSS, keyed on state attributes

**Status:** Accepted
**Date:** 2026-12-11
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The portfolio's micro-interactions (button step and press, card lift, photo zoom, underline draw)
come from the tasteskill kit's runtime, which has no licence and cannot be redistributed in a
public package. The package needs the same feel by itself, must rest under
`prefers-reduced-motion`, and must let a site with its own motion layer turn ours off.

## Decision
- All movement lives in one file, `motion.css`, keyed on `[data-slot]` and RAC's state attributes,
  for example `[data-slot=button][data-hovered] { translate: 0 -1px }`,
  `[data-slot=button][data-pressed] { scale: .98 }`. Components carry no transform or animation
  utilities of their own; colour changes on hover stay in the components (they are not motion).
- The set: button step and press; linked card lift 2px; photo zoom 1.03 inside its frame; text
  link underline draws from the left; overlay enter and exit (fade plus 4px rise or a 0.97 scale)
  through RAC's `data-entering` / `data-exiting`; drawer slide; toast slide; spinner spin;
  skeleton shimmer; progress bar width transition.
- Movement only for a fine pointer (`@media (hover: hover) and (pointer: fine)`) for hover moves;
  press works on every pointer.
- `@media (prefers-reduced-motion: reduce)`: everything rests (transitions off, the spinner shows a
  still ring, the skeleton is flat); nothing that was hidden stays hidden.
- A site opts out by importing `tokens.css` and `base.css` instead of `styles.css`, or per page with
  `<html data-motion="off">`.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Bundle the tasteskill kit | Same motion as the portfolio | No licence; JS runtime | Not ours to redistribute |
| Motion utilities inside each component | Co-located | Cannot be turned off as a whole; reduced-motion handled in many places | One file is easier to review and to opt out of |
| Framer Motion / Motion One | Springs, layout animation | ~20–40 kB, client JS for every animated part | CSS covers v1's needs |

## Consequences
### Positive
- One reviewable file; reduced motion handled once; zero JS.
### Negative
- No spring physics or layout animation; acceptable for v1.
### Risks
- `data-slot` names become public API: renaming one is a breaking change, listed in the changelog.

## Dependencies
- ADR-001 (state attributes), ADR-002 (`motion.css` entry).
