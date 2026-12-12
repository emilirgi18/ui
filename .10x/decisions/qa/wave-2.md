# QA: wave-2

**Date:** 2026-12-12 · **Verdict:** Pass (report: `reviews/2026-12-12-wave-2-qa-report.md`)

## Strategy
- **Behaviour, in jsdom:** each new part has tests for its keyboard path, its ARIA state and an axe
  pass. 56 new tests (181 in all): tools 6, forms 9, data 4, Meter 2, CommandPalette 8, BottomNav 4,
  ActionBar 3, blocks 7, `hours.ts` 7, server render 4, link targets 1, focus classes 1. Every v1
  and wave 1 test passes unchanged; that is the regression net for the parts wave 2 touched
  (`focusRing` and Field's input ring, AppShell's new slot, Closing's `data-slot`, motion selectors).
- **Real browser, every story:** the axe sweep on 74 stories in light and dark.
- **Focus rings, in Chromium:** every keyboard stop in 31 stories, v1's included, with React Aria's
  focus attributes set: each control draws its ring. Plain elements (skip link, footer links) take
  base.css's `:focus-visible` ring. This is the check v1 lacked: its rings never drew.
- **Geometry:** Site Page and the app frame at 390, 820 and 1440; every block story at 390 and 1440;
  bars at 390 and 820. The only change to an existing page is ActionBar's spacer on phones.
- **Pointer, keyboard and phone, in Chromium:** palette (shortcut, filter, run, Escape twice, focus
  return, 375 dark), BottomNav (current tab through a router, More opens the drawer), ActionBar
  (hidden at the hero and the closing, shown between, under the menu sheet), Slider and segmented
  control by keyboard, Hours across midnight and time zones (fake timers).
- **Server render:** every wave 2 part plus v1's Checkbox, Radio and Switch, part by part.

## Quality gates
`npm run check:full` green before each commit that ships code. New budgets: ComboBox + NumberField
+ Slider 80 kB, CommandPalette 60 kB, server-safe blocks 26 kB; earlier budgets unchanged.

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | Every focusable part (v1) | Focus rings never drew: Tailwind v4's `outline-none` leaves `outline-style: none` for `outline-2` | Fixed in W3 (`outline-solid`), unit test, patch changeset |
| 2 | SegmentedControl | Stretched to full width without `stretch` | Fixed in W2 |
| 3 | Meter | Normal and warning fills looked alike with an orange action colour | Fixed in W3 (normal fill `muted`) |
| 4 | BottomNav | The current tab lost its colour on hover | Fixed in W5 |
| 5 | ActionBar | The spacer was 1px shorter than the bar (its border) | Fixed in W5 |
| 6 | ComparisonTable | Hidden "Included" texts widened the page to 589px at 390 | Fixed in W6 (frame `relative`) |
| 7 | Hours | Every day name bold (`font-[inherit]` set the font family) | Fixed in W6 |
| 8 | Slider | Disabled: label and value at 50% opacity failed contrast | Fixed in W7 (only the track fades) |
| 9 | Stories, a11y sweep | The palette's Open story rendered nothing into the story root; the sweep timed out without naming it | Fixed in W7 |
| 10 | site.css | A `--bar` rule pushed the hero to 1.05 screens at 390 | Reverted in W7 |
| 11 | CommandPalette | Ctrl K did nothing on a Cyrillic or Greek layout | Fixed in Phase 5 (physical key) |
| 12 | README (v1) | The CSP list missed the hidden inputs of Checkbox, Radio and Switch | Fixed in W7 |

## Not covered
Safari, Firefox, real touch devices, screen readers (VoiceOver, NVDA), right-to-left, a phone's
on-screen keyboard over a field under a fixed bar (Chromium cannot show one), and a real Next.js app
(wave 2 adds no entry point; check-dist passes).
