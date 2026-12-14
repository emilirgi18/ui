# CTO: wave-4

**Date:** 2026-12-14 · **Spec:** `.10x/specs/2026-12-14-wave-4-design.md` (approved)

## Problem
The site side has one of most things: one hero, a header that is always solid, one quote, a close
in three footer looks. Two sites built with it share their first and last screens, so a client
site either looks like the last one or is built by hand beside the package, where it drifts from
the system and misses its checks (contrast, focus, the one-screen geometry).

## Build or buy
| Option | Verdict |
|---|---|
| Leave the variants to each site | No. Each hero and close gets rebuilt by hand, without the geometry and contrast checks. |
| A marketing-block library (copy-paste sections) | No. Its look and tokens sit beside ours; the code is copied, not versioned. |
| **Variants of our own site parts: props for looks, named parts for new layouts** | **Yes.** No new dependency; one system, one set of checks. |

## Tech direction
- No new dependencies. The header's scroll state is CSS (scroll-driven animation, `@supports`
  gated), not a script.
- One brand colour scope beside `.dark`, built from the two colours a brand already sets
  (`action`, `action-ink`): every part on a brand band reads its colours from it.
- Looks are props, layouts are parts (ADR-013). ADR-014 records the brand scope, the scroll-driven
  header and the announcement bar's offset.
- Every new behaviour sits behind a prop: an upgrade with no code change renders the same.

## Cost and opportunity
- Wave 4 is 21 items, about 1.5 times wave 3: five to six days in half-day tasks.
- Owner's plan: twelve site groups in three waves (4, 5, 6), released together as **0.4.0** after
  wave 6. Each wave is merged and pushed with its own checks; nothing is published in between.
- Dates and more forms (wave 2's list) follow the site waves; charts stay set aside.

## Risks owned here
- **A long unpublished stretch.** Three waves before 0.4.0. Accepted by the owner; mitigated by
  merging and pushing each wave with its checks green, and the open Version PR showing what 0.4.0
  holds.
- **Prop growth on site parts.** Each look is a small union defaulting to today; a different
  structure is a new part.
