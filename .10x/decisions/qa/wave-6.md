# QA: wave-6

**Date:** 2026-12-14 · **Verdict:** Pass (report: `reviews/2026-12-14-wave-6-qa-report.md`)

## Strategy
- **Behaviour, in jsdom:** each new part has tests for its markup, its ARIA names and an axe pass.
  46 new tests (320 in all): the dates helper 10 (moments in Auckland and Los Angeles, wall-clock
  values, the machine's own zone at Kiritimati and Pago Pago, spans in and across months, an end
  before the start, rolled-over dates), blog and articles 7 (cards and rows, featured, the
  stretched link named by the title alone, the article header with and without a cover, Prose's
  selectors weighing nothing outside `:where()`), legal and help 8 (the marking on scroll, a press
  held until its jump lands, the page's end, the fold, the cookie form's two choices), portfolio and
  cases 8 (cards, featured, empty, the current tag, counts, the case header's limits, every list
  part at `titleLevel` 2 under an h1), events and jobs 9, server render 4. Every earlier test passes
  unchanged.
- **Spikes (W0):** the section marking and the press rule checked at 62 frames a second with smooth
  scrolling; the cookie bar's height at 320–1440 and Tab sweeps (18 stops at 390, 26 at 1440) with
  no focused control under it.
- **Real browser, every story:** the axe sweep on 141 stories in light and dark: 0 violations
  (12 found on the first run, fixed: see Bugs).
- **Layout, in Chromium:** every new story measured at 1440×900, 1024×768, 820×1180 and 390×844
  (no sideways scroll; cards two across from 768; covers starting on the first screen; the case
  header and team rows stacking on a phone; pills 44px) and checked by eye.
- **Focus rings, by keyboard in the top page:** 106 stops in 7 stories, each focus-visible with a
  2px ring on the control or its card; none under the cookie bar.
- **Geometry against `main` (`6117220`):** 124 shared stories × 390, 820, 1440 (372 pairs) with
  animations off: identical.
- **Server render:** every wave 6 part, with `javascript:` fed to every URL prop; no inline style.

## Quality gates
`npm run check` green before each batch's commit; `check:full` green at W5. `/site` is 52.87 of
55 kB (the owner raised it from 52 for wave 6); new lines OnThisPage 9.54 (11) and the server-safe
parts 23.6 (26). No new tokens or contrast pairs.

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | OnThisPage | A pressed link stayed marked after scrolling back to the top | Fixed (W0): held until the jump lands, let go after 24px |
| 2 | ArticleHeader | An empty band under the cover at 820×1180 | Fixed (W1): the cover grows to fill |
| 3 | Prose | Jumps landed 40px low under an AnnouncementBar (its height counted twice) | Fixed (W2) |
| 4 | TagFilter | "Branding4" read as one word | Fixed (W3): a space |
| 5 | Covers | An inline `--pos` style a strict CSP drops | Fixed (W5): a class |
| 6 | List parts | Titles had to be h3, skipping h2 under an index page's h1 | Fixed (W5): `titleLevel` 2 |
| 7 | Prose story | A long `pre` not reachable by keyboard | Fixed (W5): `tabIndex` in the story, as the README advises |

## Known, not fixed
FAQ (wave 5) counts an AnnouncementBar's height twice when a question is jumped to (40px more room
than needed): the same cause as bug 3, out of wave 6's scope. A follow-up.

## Not covered
Safari, Firefox, real touch devices, screen readers, right-to-left, a real Markdown pipeline and
sanitiser, a real consent endpoint, iOS's toolbar with the sticky cookie bar, daylight-saving
changes inside an event, and reduced motion emulated in a browser.
