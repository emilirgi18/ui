# QA: wave-14

**Date:** 2026-12-25 · **Branch:** `wave-14` · **Spec:** `specs/2026-12-25-wave-14-design.md` ·
**Built:** `decisions/sde/wave-14.md` · **Report:** `reviews/2026-12-25-wave-14-qa-report.md`

## Risk profile

- **The dark theme moves every dark pair at once.** Text, lines, status inks and chart marks all
  sit on the new ground; one pair under its contrast floor fails on every page in dark mode.
- **Touch areas can overlap or steal taps.** An invisible 44px area that runs into a neighbour
  sends a tap to the wrong control. A growing control can also move the layout of every page.
- **FileUpload changes element before and after hydration.** A file picked before the script runs
  must be kept, a wrong one refused, and the form must post one `cv` entry, not two.
- **Server-passable props come from URLs.** Pagination's pattern takes a query and a page a visitor
  can type.
- **The recipes are copied into apps,** so their no-script posts must work in real browsers.

## Strategy (risk first)

1. Contrast for every pair (`npm run contrast`) and the dataviz validator on both new grounds.
2. A touch probe on every story at 390 with a coarse pointer, then real taps 21px from each
   target's centre, so touch areas are tested by where the tap lands, not by their size.
3. Geometry of every story against a fresh build of `main`: only intended stories may move.
4. Unit tests for the new props, each tried against a broken version (the early read dropped, the
   input always hidden, the scroll rule removed) to see it fail.
5. No-script posts in Chromium and Firefox from the server HTML, now with the real stylesheet.
6. The standing sweeps: axe on every story in both themes, screenshots in light and dark.

## Quality gates (all passed)

| Gate | Result |
|---|---|
| `npm run check` | pass; 1076 tests (1047 at wave 13); every size line met (`/site` 108.89 of 109 kB, app set 243.56 of 244 kB) |
| Contrast | every pair passes in light and dark (e.g. muted on surface-2 5.22:1; chart-muted on surface 3.12:1) |
| Chart palette, dataviz validator | categorical dark on `#202023` and `#2a2a2e`: all pass (CVD 10.1, normal 21.1, all ≥3:1); ordinal ramp pass |
| Story sweep (axe) | 300 stories × light and dark: 0 violations |
| Touch probe (coarse, 390) | 300 stories: 0 controls under 44px (43 at the start of the touch batch) |
| Taps 21px from centre | 82 targets: 0 miss |
| Geometry against `main` | 885 views; differences only where intended: FeatureRows' arrow links, the recipes rewritten (About's team row, Press's names, Integrations without the extra h2, PageTop's plain trail), FileUpload's DOM order; the live chart and branches' clock (equal when measured together) |
| Shift+Tab up seven recipe pages | no control touches the header (before the fix: "Send application" wholly under it) |
| Heading jumps | land at 96px as before (article h2, services and trust FAQs) |
| No script | Chromium and Firefox: the signup posts urlencoded; the application posts multipart with one `cv` file entry, the message, link, keep and website |
| Screenshots | About, Press, Integrations, Job application at 1440 light and 390 dark; the wave's new stories at 1440 light and 390 dark |

## Bugs found and fixed in the wave

| Bug | Found by | Fix |
|---|---|---|
| Slider's touch circle was 40px: measured inside the thumb's border | touch probe | `before:-inset-3.5` (44px) |
| A control reached with Shift+Tab, an anchor jump or an error link could sit wholly under the fixed header (WCAG 2.4.11); there before this wave | the no-script harness, first run with the real stylesheet: Firefox's fragment jump put the email field under the header, and the click hit a nav link | the root's `scroll-padding-top` counts the header when SiteHeader is on the page; a test reads the rule; patch changeset |
| React Aria's Breadcrumbs in PageTop put `/site` 4.6 kB over its limit | `size-limit` | a plain trail with the same look |

## Lessons for the next waves

- The no-script harness had run with an empty stylesheet since wave 13, so it never saw the fixed
  header. It now copies the built Storybook CSS each run.
- A touch probe that measures size misses overlap and borders: keep the tap test beside it.

## Not covered

- Safari and WebKit; real phones; a screen reader listened to by ear.
- A Next.js or Vite app built from the recipes.
- Shift+Tab was walked in Chromium only; Firefox was covered by its fragment jumps in the harness.
- No real server received the posts; the harness records what the browser sends.
