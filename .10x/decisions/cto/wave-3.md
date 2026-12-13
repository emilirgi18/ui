# CTO: wave-3

**Date:** 2026-12-13 · **Spec:** `.10x/specs/2026-12-13-wave-3-design.md` (approved)

## Problem
After wave 2 an app has its frame, inputs and figures, but every card is the same bordered box,
the side menu is always a full column, and each page's top and each settings page are laid out by
hand. Those hand-made layouts are where projects drift apart: three card styles in one app, page
titles at different sizes, a save button that scrolls away from a long settings form.

## Build or buy
| Option | Verdict |
|---|---|
| Leave the layouts to each project | No. The same page top and settings layout get rebuilt in every app, each slightly different. |
| A block library (copy-paste dashboard templates) | No. Its look sits beside ours and its code is copied, not versioned; fixes never reach the apps. |
| **Variants of our own parts: `variant`, `density` and `size` props on existing parts, plus a few named layouts built from them** | **Yes.** No new dependency; looks stay one system. |

## Tech direction
- No new dependencies. React Aria stays `~1.23`; the strip's names use our `Tooltip`.
- Looks are props; layouts are parts (ADR-013 records it).
- Every new behaviour sits behind a prop: an upgrade with no code change renders the same.

## Cost and opportunity
- About half of wave 2: roughly four to five days in half-day tasks. Additive: 0.3.0.
- Charts were offered and set aside by the owner ("maybe not now"). The site-side variants come
  next; the date and form parts after them.

## Risks owned here
- **Still ahead of a production user (ADR-008).** Accepted as for wave 2: 0.x, additive, small
  generic parts.
- **Prop growth.** Each variant prop is a small union with today's look as its default; a layout
  that changes structure becomes a part instead of another prop.
