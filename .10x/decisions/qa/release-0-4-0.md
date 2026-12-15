# QA: release-0-4-0 (release QA before publishing 0.4.0)

**Date:** 2026-12-15 · **Verdict:** Pass after fixes. One release-blocking bug was found and fixed
(report: `reviews/2026-12-15-qa-report.md`). A second round the same day, on the owner's word ("Fix
all suggestions and also the ones still open"), fixed every known item and did the six design notes.

The owner chose the scope "Release QA, no downloads": everything ran on what was already installed
(the npm cache, Chromium 1228, Firefox 162). WebKit and a coverage tool would have needed downloads.

## Strategy
Waves 1–6 already had jsdom tests, the axe sweep and layout checks per wave. This pass looked for
what those layers cannot see: the package as a consumer installs it, a second browser engine, the
narrowest phones and user text settings, and the site parts' look.

- **Order dependence:** the suite run 3 times in shuffled order (seeds 215171, 213822, 250633):
  320/320 each time.
- **The packed package in a real app:** `npm pack` of a fresh build, installed offline into a new
  Next.js 16.5.1 app (React 19.3.1, Tailwind 4.3.5) with the README's CSS lines.
  - Every wave's 49 server-render fixtures, as Server Components and as client.
  - Server actions; ContactForm and SignupForm through a failed send and then a corrected one.
  - CookieBar with and without JavaScript, the consent read back by the server.
  - The README's first example.
- **Firefox 162,** driven through WebDriver BiDi: every story (141) at 390 and 1440. Checked: it
  loads, no console errors, no sideways scroll.
- **Chromium sweeps of every story:** 320px; right-to-left at 390 and 1440; reduced motion
  (nothing left hidden, nothing looping); 200% text and WCAG 1.4.12 text spacing at 390 and 1440.
- **Design taste:** the taste skill's layout checker on 17 page-level site stories at 1440 and
  390, and a review by eye of the first screens and full pages.

## Bugs
| # | Where | Bug | Severity | State |
|---|---|---|---|---|
| 1 | ContactForm (wave 5) | After a failed send, the site's field error stayed on the field as a native custom error. Once the visitor corrected the field, the browser still refused every later send until a reload. | Release-blocking | Fixed: the error clears once its field is edited, and a new answer shows again. 2 jsdom tests; checked again in the Next app |
| 2 | SignupForm (wave 4) | The same stuck error. React also empties the form after its action runs, and there was no way to put the typed address back | High | Fixed the same way; new `defaultValue` prop. 2 tests |
| 3 | NavMenu (published since 0.1.0), SiteHeader | A closed panel still drew its padding, border and ground. React Aria hides it with `hidden="until-found"`. Seen as an empty box under each menu, and a doubled line under a closed menu in the phone sheet | Medium | Fixed: a closed panel is hidden fully. New browser guard `hidden-drawn` in `a11y-stories.mjs` (fails on the old code) |
| 4 | NumberField (published since 0.2.0) | In a grid or a flex row, its input held it at 345px, past a 320px phone's edge | Medium | Fixed: `min-w-0` on the field. New guard `sideways-320` (fails on the old code) |
| 5 | Quote (published since 0.2.0) | A logo beside the name ran 13–23px past a 320px phone's edge | Low | Fixed: the caption wraps |
| 6 | Pricing's price switch (wave 5) | The Yearly choice and its tag ran 3px past a 320px phone's edge | Low | Fixed: the tag wraps under the word |
| 7 | README | The first example fails `next build` in an App Router page: a function child passed from a Server Component | Medium (docs) | Fixed: `'use client'` and a sentence on Client Components |
| 8 | Avatars story | The story's row ran past a phone's edge | Story only | Fixed: the row wraps |
| 9 | Repository | Nine vim swap files have been tracked since `c02f3f8` (wave 3) | Hygiene | Deletion committed; `.*.sw?` ignored |
| 10 | Section, Closing, every hero (site) | At 1440 with text at 200% (WCAG 1.4.4), the words ran past their box onto the next section in 15 of 63 site stories; with wider text spacing (1.4.12) in 10. The first sweep missed it: it looked for cut-off text, not overlap | Medium | Fixed: from 1280px a section's one or two screens are a minimum (grid `auto 1fr`, the wrap's own minimum), so only words grow it; a hero is `100svh` at least from 640px. Hero pictures grow from a `0px` basis (`0%` counts the picture's height in an unsized parent; `SplitHero`'s uses `contain-size`), so they fill what the words leave and never make a hero taller. Now 0 of 63 at 1440 and 820 in both modes. Guard `spill-text-200` (fails on the old code) |
| 11 | SegmentedControl, underline Tabs, DropdownMenu (app); the logo tiles and SideNav stories | At 200% text a 390px phone scrolled sideways: the segments and tabs did not wrap, the menu's 12rem minimum is 384px | Low | Fixed: segments and tabs wrap (segments grow with their text), the menu's minimum is capped by the screen, the two stories wrap. Guard `sideways-text-200` (fails on the old code) |
| 12 | ProductHero (CentredHero) | Its picture was clipped at 200% text | Low | Fixed with 10: the words keep their room and the picture fills the rest of the screen, cut by its edge as designed |
| 13 | FAQ (wave 5) | With an AnnouncementBar a jump to a question landed at 176px, the bar counted twice | Low | Fixed: the root's scroll padding gives the bar. Measured in Chromium: 136px with the bar, 96 without, as a heading in Prose |

## Known, not fixed
None. (The Hours story's open-or-closed line follows the clock, so a geometry baseline differs there
by the time of day.)

## Design notes for the owner (done in the second round)
1. **Site/Page's "About" band was 23% content.** Done in the story: a photograph on the right,
   the timeline under the words.
2. **The article's empty middle at 1440.** Done: the reading column sits in the middle columns
   (3–9 from 1024px, 4–9 from 1280px) with "On this page" beside it, in the article and privacy
   stories and the README recipe. The case study's chapters now set the heading left (5 columns),
   the text right (columns 7–12).
3. **The case head on a phone.** Done in `CaseHeader`: below 640px the results follow the cover, so
   the first screen ends on the picture. Only the look moves (`order`); the results come first in
   the markup and hold nothing that takes focus.
4. **The header scrim read as a grey band.** Done: full strength under the words (the header's top
   three quarters), then an ease-in-out tail to two and a half headers. `--color-over-fade`, a dark
   of the photo's hue, is now in the README; it must stay at least 60% opaque.
5. **Drawn landscapes, one three times.** Done: six Wikimedia Commons photographs (CC BY 2.0,
   CC BY-SA 2.0, 3.0 and 3.0 AT, public domain) from the taste skill's vetted local library, so
   nothing was downloaded. They are in `.storybook/public/demo/photos/` with `CREDITS.md`, for
   Storybook only (not in the package). Site/Page: the hero, three different work cards, the About
   band, and a credit line in its footer. The case study's cover is the bakery's oven, credited in
   the story's description.
6. **One linked name among plain ones.** Done: all three names in Team with bios link.

## Quality gates
- `npm run check`: green, 324 tests.
- The story sweep (`npm run a11y`, CI): 141 stories × light and dark, with four guards
  (`hidden-drawn`, `sideways-320`, `sideways-text-200`, `spill-text-200`): 0 violations.
- Geometry of every story at 390, 820 and 1440 against the build before the second round: only
  the stories that were meant to change, and the wrap's own height in six 1440 sections; no hero
  moves at normal text size.
- Sizes: `/site` 53.13 of 55 kB; all app 132.96 of 150.
- `.changeset/`: `qa-form-answers` (minor); `qa-closed-menus`, `qa-narrow-phones`,
  `qa-large-text`, `qa-faq-jump` and `qa-header-fade` (patch).

## Not covered
Safari and WebKit (needs a download), real touch devices, screen readers, a coverage report (needs
a download), Next.js Pages Router, React Server Components outside Next.js.
