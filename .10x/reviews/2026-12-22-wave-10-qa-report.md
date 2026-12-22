# QA report: @emilirgi/ui wave 10

**Date:** 2026-12-22 · **Branch:** wave-10 · **Verdict:** Pass, after the review fixes

## Results
| Check | Result |
|---|---|
| Typecheck, lint, format | Pass |
| Tests | 751 passed (745 before the review; 6 added, none removed) |
| check-dist | 94 client modules, 115 server-safe, exports complete |
| Size (brotli) | `/site` 108.13 (109, the owner's line for the wave); every new line within its limit (search dialog 37.23 of 40) |
| Storybook build and sweep (`npm run a11y`, as in CI) | 210 stories × light and dark: 0 violations |
| Chromium 149, the 22 wave 10 stories | 320, 390, 1440 and 200% text at 390 and 1440 (110 views), and 320 with 200% text and 768 at 100% and 200% (66 views): no sideways scroll or spill |
| Firefox (headless) | The 22 × 320, 390, 1440 (66 views): clean, no console errors |
| Geometry against the wave 9 baseline | 564 views at 100% and at 200% text: identical apart from the two lines that follow the clock |
| Forms with no script (Chromium, JavaScript off; Firefox) | Helpful, CookieSettings, ThemeSwitch, SiteSearch and CookieBar post the documented names with `formFields`; the `<details>` menus open |
| Script held back 2.5 s (Chromium) | Switches, typed search text and comments, open menus kept; the dialog opens with the typed text; the trigger keeps focus (after the fix) |
| React actions (jsdom) | Accept all, Save and Reject all redraw the switches; a failed save keeps them when the app passes back what was posted |
| Theme | "System" follows the device both ways without a reload |
| Touch (coarse pointer, 390px) | Every control outside running text 44px, apart from SearchField's Clear (36px, since wave 1) |
| Keyboard | A ring on every Tab stop in the 22 stories |
| Server render | Every part with `javascript:` links; empty and bad data render without throwing |

## Bugs found and fixed in the review
| Where | Bug | Fix |
|---|---|---|
| SearchTrigger | A visitor who tabbed to it while the page loaded lost focus when the link became a button | The button takes focus when the link had it |
| TagFilter | With `onChange`, a tag on another site threw in `pushState` and the click did nothing | Only this site's URLs filter in place; others are plain links |
| CookieBar (since wave 6) | At 320px with 200% text, Reject ran 12px past the bar's edge | The buttons wrap |
| README | The theme recipe left System pressed before the script on a dark page | `defaultValue={theme}` |
| README | A failed CookieSettings save reset the visitor's switches | Pass back what was posted |

Found and fixed in W5 before the review: CookieBar's settings link was 22px on a touch screen.

## Open
- SearchField's Clear is 36px on a touch screen (main entry, since wave 1).
- TagFilter spreads a non-object `history.state` (no known router keeps one).

## Not covered
Safari and iOS, real touch devices, screen readers, right-to-left, a real search index, Shiki
itself.
