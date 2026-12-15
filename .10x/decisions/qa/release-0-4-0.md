# QA: release-0-4-0 (release QA before publishing 0.4.0)

**Date:** 2026-12-15 · **Verdict:** Pass after fixes. One release-blocking bug was found and fixed
(report: `reviews/2026-12-15-qa-report.md`)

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

## Known, not fixed
- At 200% text on a 390px phone, some app parts scroll sideways: SegmentedControl, Tabs, logo
  tiles, SideNav, DropdownMenu. Nothing is cut off, and the 320px check passes at normal text size.
  Low; a follow-up.
- Closing is exactly one screen tall (a height, not a minimum). At 200% text its content runs below
  its box. That does no harm while a Closing is last on the page, as designed. Low.
- ProductHero's screen picture is clipped at 200% text. It is a picture of an interface, not
  content.
- FAQ counts an AnnouncementBar's height twice on a jump (from wave 6, still open).

## Design notes for the owner (not changed)
1. A short section still fills a whole screen. Site/Page's "About" band is 23% content at 1440.
   Either an option for content height, or a picture beside it.
2. Article and case study at 1440: the reading column sits on the left, "On this page" at the far
   right, and about 350px between them is empty. Either centre the column with the contents beside
   it, or put a case's chapters as heading left, text right.
3. The case study head is 1.28 screens on a 390px phone: the facts and results push the cover
   below the fold. The results could move under the cover on phones.
4. The see-through header's dark scrim reads as a grey band over a light, warm picture. A scrim
   tinted from the picture would sit better.
5. The stories use drawn landscapes, the same one three times in Site/Page's work cards. Real
   photographs (licensed stand-ins), a different one per card, would show the look better.
6. Team with bios: one linked (underlined) name beside two plain ones looks uneven. Link all or
   none.

## Quality gates
- `npm run check`: green, 324 tests.
- The story sweep (`npm run a11y`, CI): 141 stories × light and dark, now with the two new guards:
  0 violations.
- Sizes: `/site` 53.12 of 55 kB; all app 133.04 of 150.
- `.changeset/`: `qa-form-answers` (minor), `qa-closed-menus` and `qa-narrow-phones` (patch).

## Not covered
Safari and WebKit (needs a download), real touch devices, screen readers, a coverage report (needs
a download), Next.js Pages Router, React Server Components outside Next.js.
