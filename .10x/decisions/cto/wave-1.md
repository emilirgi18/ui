# CTO: wave-1

**Date:** 2026-12-12 · **Spec:** `.10x/specs/2026-12-12-wave-1-design.md` (approved)

## Problem
v1 has the parts of a dashboard but not its frame. A client app built on it today would hand-write
its header, sidebar, mobile drawer and skip link, and every table that needs "show more" would
invent its own. Those are the pieces most likely to be done badly by hand (focus, Escape, current
page, landmarks), which is the reason the package exists.

## Build or buy
| Option | Verdict |
|---|---|
| Leave app chrome to each project | No. It is the same code in every dashboard, and the accessibility traps are the ones React Aria already solves. |
| Adopt a layout kit (a dashboard template, React Spectrum's shell) | No. Their look and structure would sit beside ours; the same reasoning as v1. |
| **Build on React Aria: `NavigationTree`, `Disclosure`, `SearchField`, `Table`** | **Yes.** Same principle as v1: buy behaviour, build the look. |
| Use React Aria's tree rows for expandable table rows | Not now. Their switch is not in the public types of 1.23; we build a detail row on public API only. |

## Tech direction
- No new dependencies. React Aria stays pinned to `~1.23`.
- `NavigationTree` is new in 1.23; using it early is accepted because it is exported without the
  `UNSTABLE_` prefix and our wrapper keeps consumers away from its shape.

## Cost and opportunity
- About four to five days of work in the v1 style (half-day tasks). It is all additive: 0.2.0.
- The first npm publish still waits on the owner's scope; wave 1 does not block it, and can ship
  as 0.1.0 + 0.2.0 or folded into the first publish.

## Risks owned here
- **Building ahead of a production user** (ADR-008). Accepted for wave 1 only: any first project
  needs a frame. Waves 2 and 3 wait for a project to ask.
