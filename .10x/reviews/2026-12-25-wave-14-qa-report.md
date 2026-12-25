# QA report: @emilirgi/ui wave 14

**Date:** 2026-12-25 · **Branch:** `wave-14` (from `main` at `0ba59bc`) · **Verdict:** Pass
after one fix found in verification

## Results

| Check | Result |
|---|---|
| `npm run check` (types, lint, format, tests, contrast, build, check-dist, attw, size) | pass; 1076 tests in 100 files |
| Size | `/site` 108.89 of 109 kB (`main` 108.42); app set 243.56 of 244 kB (`main` 243.29) |
| Contrast, light and dark | every pair passes |
| Chart palette on `#202023` and `#2a2a2e` | dataviz validator: all pass |
| axe, every story, both themes | 300 × 2: 0 violations |
| Touch probe at 390, coarse pointer | 300 stories: 0 controls under 44px |
| Taps 21px from each target's centre | 82 targets: 0 miss |
| Geometry against `main` | 885 views; only intended changes (QA note lists them) |
| Shift+Tab up seven recipe pages (Chromium) | no control touches the fixed header |
| Heading jumps | 96px at 1280, as before |
| No-script posts, Chromium and Firefox | both forms post; the application sends one `cv` file entry |
| Screenshots, light 1440 and dark 390 | About, Press, Integrations, Job application and the new stories read well |

## Found and fixed

1. Slider's touch circle was 40px (inside the border): now 44px.
2. Focus and jumps could land under the fixed header (WCAG 2.4.11, there before the wave): the root's
   `scroll-padding-top` now counts SiteHeader; patch changeset; a test that fails without it.
3. PageTop with React Aria's Breadcrumbs was over the `/site` size limit: a plain trail.

## Flaky

`forms.test.tsx` "Select opens from the keyboard…" failed once in a full run; it passed alone three
times and in every full run since. Watch it.

## Not covered

Safari and WebKit, real phones, a screen reader by ear, a built Next.js app, Shift+Tab in Firefox
(its fragment jumps were covered), a real server receiving the posts.

Notes: `decisions/qa/wave-14.md`.
