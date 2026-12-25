# QA decisions

Quality gates for every change: `npm run check` locally, `check:full` in CI (adds the Storybook
build and the real-browser axe sweep, light and dark). A release runs `check` before it publishes.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | v1 verified 2026-12-12 |
| wave-1 | [wave-1.md](wave-1.md) | Verified 2026-12-12 |
| wave-2 | [wave-2.md](wave-2.md) | Verified 2026-12-12 |
| wave-3 | [wave-3.md](wave-3.md) | Verified 2026-12-13 |
| wave-4 | [wave-4.md](wave-4.md) | Verified 2026-12-14 |
| wave-5 | [wave-5.md](wave-5.md) | Verified 2026-12-14 |
| wave-6 | [wave-6.md](wave-6.md) | Verified 2026-12-14 |
| release-0-4-0 | [release-0-4-0.md](release-0-4-0.md) | Release QA 2026-12-15: pass after fixes (13 fixed, 1 release-blocking); the six design notes done; nothing known open |
| wave-7 | [wave-7.md](wave-7.md) | Verified 2026-12-20: pass (8 fixed, one from the security review) |
| wave-8 | [wave-8.md](wave-8.md) | Verified 2026-12-21: pass (11 fixed, two from the security review) |
| wave-9 | [wave-9.md](wave-9.md) | Verified 2026-12-21: pass after the review fixes (choices kept across hydration, the look before the script, labels, 320px at 200% text) |
| wave-10 | [wave-10.md](wave-10.md) | Verified 2026-12-22: pass after the review fixes (SearchTrigger keeps focus across hydration, TagFilter's tags on other sites, CookieBar's buttons at 320px with 200% text; README: ThemeSwitch `defaultValue`, CookieSettings after a React action) |
| wave-11 | [wave-11.md](wave-11.md) | Verified 2026-12-23: pass (MemberList's Save before the script and PlanCard's dateless status fixed; no-script posts in Chromium and Firefox; geometry unchanged) |
| wave-12 | [wave-12.md](wave-12.md) | Verified 2026-12-24: pass (958 tests; sweep 275×2 clean; geometry against `main` identical; no-script and hydration under a strict CSP in Chromium and Firefox; 50,000 points: a resize about 45 ms, a pointer move one frame) |
| wave-13 | [wave-13.md](wave-13.md) | Verified 2026-12-25: pass (1047 tests; sweep 295×2 clean; SignupForm's field on phones and the search page number fixed; price rule, calculator and no-script markup tested; no-script posts in Chromium and Firefox) |
| wave-14 | [wave-14.md](wave-14.md) | Verified 2026-12-25: pass (1076 tests; sweep 300×2 clean; touch 0 under 44px, 0 missed taps; geometry intended only; no-script posts in Chromium and Firefox with one `cv` entry; Slider's touch circle and focus under the fixed header fixed) |

## Browser guards in the story sweep
Besides axe, `scripts/a11y-stories.mjs` fails a story when a hidden element still paints
(`hidden-drawn`), when the page scrolls sideways at 320px (`sideways-320`), and, with text at 200%,
when a 390px phone scrolls sideways (`sideways-text-200`) or a section's content runs past its box
at 1440 (`spill-text-200`). All four were added by the release QA on 2026-12-15, and each failed
on the code before its fix.

## The no-script harness runs with the real stylesheet
Since wave 14 the no-script harness copies the built Storybook CSS on every run. From wave 13 it had
run with an empty stylesheet, so it never saw the fixed header that hid fields on a jump.
