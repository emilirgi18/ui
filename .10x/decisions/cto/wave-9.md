# CTO: wave-9

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-9-design.md` (approved 2026-12-21)

## Problem
`/site` builds a company's pages, posts, events and bookings, but a shop or a place has to hand-build
its product grid, product page, cart, menu or price list and locations. Those are where sites most
often break for keyboard and screen-reader users (swatches by colour alone, struck prices that are
never read out, steppers without names, carts that lose focus after Remove) and where they break
before the script loads.

## Build or buy
| Option | Verdict |
|---|---|
| A hosted shop's widgets (a buy button, an embedded cart) | No. Third-party script, cookies and storage; the package sends and stores nothing (roadmap "Kept out"). |
| A headless-commerce UI kit | No. Tied to one platform's data model and its client; a second look beside ours. |
| A before/after or carousel library | No. A few lines on our Slider and a scroll container; libraries in this space autoplay and drag by default. |
| **Our own parts on React Aria (already installed) and `/site`'s blocks, posting plain forms to the app** | **Yes.** Any shop backend fits, since every part takes the app's strings and posts to the app's action. |

## Tech direction
- Everything in `/site` (owner). Measured with esbuild on today's `dist`: `/site` 84.85 kB; adding
  NumberField, RadioGroup, Slider and Badge from the app set makes it 97.30 kB (NumberField 7.3 of
  that, Slider 4.8). With wave 9's own code, size-limit's reading is expected near 100 kB from
  79.17; the owner sets the new line after seeing the measured number.
- No money maths, no cart state, no fetch (owner: prices as strings, forms to the app's action).
- No new dependency. React Aria's pinned `~1.23.0` covers every part.
- ADR-020 records the decisions.
