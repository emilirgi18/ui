# CTO: wave-2

**Date:** 2026-12-12 · **Spec:** `.10x/specs/2026-12-12-wave-2-design.md` (approved)

## Problem
With wave 1 a client app has its frame and a site has its header, footer and `Section`, but every
block inside a section, every bar at the bottom of a phone, every input past text and choices, and
the ⌘K palette is still written by hand in each project. The hand-written versions are where the
traps are: a combo box's focus and list, a slider's keyboard, a fixed bar that covers content or
takes focus while hidden, opening hours in the wrong time zone.

## Build or buy
| Option | Verdict |
|---|---|
| Leave these to each project | No. Same reasoning as v1 and wave 1: the same code in every project, with the accessibility traps React Aria already solves. |
| A command-palette library (cmdk and similar) | No. React Aria's `Autocomplete` with a `Menu` does it inside our Dialog, with our look, and no new dependency. |
| A page-section kit (a marketing template) | No. Its look and structure would sit beside ours; our blocks follow the `Section` frame and the tasteskill rules. |
| **Build on React Aria 1.23: `ComboBox`, `NumberField`, `Slider`, `ToggleButton(Group)`, `Toolbar`, `Meter`, `TagGroup`, `TableFooter`, `Autocomplete`; plain markup for the page blocks** | **Yes.** Buy behaviour, build the look. |

## Tech direction
- No new dependencies. React Aria stays pinned to `~1.23`.
- `SelectionIndicator` is new; used for SegmentedControl's pill with a CSS fallback ready
  (spec risk table).
- Page blocks are server-safe markup; only `Hours` needs the client, for the clock.

## Cost and opportunity
- About twice wave 1: roughly eight to ten days in half-day tasks. All additive: 0.2.0.
- It is the first release through trusted publishing (ADR-011), so it also proves the pipeline.

## Risks owned here
- **Building ahead of a production user (ADR-008).** The wave 1 note said waves 2 and 3 would wait
  for a project to ask. The owner chose on 2026-12-12 to build all of wave 2 now. Accepted: the
  package is 0.x, every part is additive, and the spec keeps each part small and generic. The cost
  is parts that may change once a real project uses them; minor versions absorb that.
- **Size.** Twice wave 1 in one release. Built in batches, each green before the next (spec §7).
