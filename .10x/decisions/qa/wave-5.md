# QA: wave-5

**Date:** 2026-12-14 · **Verdict:** Pass (report: `reviews/2026-12-14-wave-5-qa-report.md`)

## Strategy
- **Behaviour, in jsdom:** each new part has tests for its markup, its ARIA names and an axe pass.
  24 new tests (274 in all): Pricing and FAQ 8 (no switch without `billing`, the switch's group,
  prices and buttons, `defaultPeriod`, two blocks switching apart, one plan's reading order, FAQ
  rows by default, columns, the aside), contact and 404 6 (the ways and the external link, a URL
  action, a failed send through `useActionState` with errors, refill and focus, success clearing,
  NotFound, the newsletter band), logos, people and gallery 6 (the wall, the bio outside the link, tiles as links, open, move, wrap and
  announce, focus back to the last photo's tile, modifier presses), server render 4. Every earlier
  test passes unchanged.
- **Hydration (spike T0.1):** a radio changed before `hydrateRoot` stays changed, with no
  recoverable error.
- **Real browser, every story:** the axe sweep on 124 stories in light and dark.
- **Layout, in Chromium:** every new story measured at 1440×900, 1024×768, 820×1180 and 390×844
  (one screen or two where designed, no sideways scroll, nothing past an edge or out of its
  section) and checked by eye.
- **The switch, in Chromium:** Tab then the arrow checks Yearly; the prices and the Team link
  follow; the chosen label draws the ring.
- **The gallery, in Chromium:** open, the arrows, the wrap round, the live region ("3 of 6: …"),
  the page scroll locked, Escape and Close returning focus to the last photo's tile with its ring,
  a modifier press opening the image as a link, the fade at each move.
- **Focus rings, by keyboard:** 47 stops in 10 new stories and the dialog's three buttons, each a
  2px ring (white on the brand band, inside the cell on the logo wall, orange-500 on the dialog's
  near-black).
- **Geometry against `main` (`1d503f0`):** 112 shared stories × 390, 820, 1440 (336 pairs) with
  animations off: identical but for the new `plan-price` slot name on the Pricing story's three
  prices (same rectangles).
- **Server render:** every wave 5 part, with `javascript:` fed to every new URL prop.

## Quality gates
`npm run check` green before each batch's commit; `check:full` green at W4. `/site` is 49.48 of
52 kB (the owner raised it from 45 for the gallery's dialog); new lines Gallery 31.45 (35) and
ContactForm 24 (27); server-safe page blocks 24.17 (26). No new tokens or contrast pairs.

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | Pricing | In `@layer components` the price's `flex` beat `display:none`: both prices showed | Fixed in W1 (the rule sits outside the layers) |
| 2 | Pricing | The Yearly choice and its tag read as "YearlyTwo months free" | Fixed in W1 (a space), test |
| 3 | FAQ aside | An `<aside>` inside the section failed axe's complementary-landmark best practice | Fixed in W1 (a `div`) |
| 4 | NotFound | The links' `nav` was named from a ReactNode `aria-label` | Fixed in W2 (`aria-labelledby` on the visible label), test |
| 5 | Gallery | The tile's name ran the alt and "Open larger" together | Fixed in W3 (a space node), test |
| 6 | Gallery | Moving between photos didn't fade, against spec §3.11 | Fixed in W3 (motion.css), checked |
| 7 | `/site` budget | The dialog code took `/site` to 49.48 kB, over 45 | The owner raised the limit to 52 kB |

## Not covered
Safari and Firefox (`:has()` is Baseline since December 2023; without it the switch does nothing
and both prices show, each with its period), real touch devices (no swipe is offered by design),
screen readers (VoiceOver, NVDA), right-to-left (the gallery's arrow keys don't flip), a real
server function behind ContactForm, real photographs at full size, iOS's scroll lock, and
`prefers-reduced-motion` emulated in a browser (the pane can't; the rule is the measured
`data-motion="off"` one).
