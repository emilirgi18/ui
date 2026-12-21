# QA report: @emilirgi/ui wave 9

**Date:** 2026-12-21 · **Branch:** wave-9 · **Verdict:** Pass, after the review fixes (`b08ca99`)

## Results
| Check | Result |
|---|---|
| Typecheck, lint, format | Pass |
| Tests | 646 passed (634 before the review; 12 added, none changed or removed) |
| check-dist | 85 client modules, 103 server-safe, exports complete |
| publint / attw | Pass |
| Size (brotli) | `/site` 97.2 (100, the owner's line for the wave), ProductHeader 46.56 (49), Cart with OrderSummary 34.28 (37), RatingInput 24.56 (27), BeforeAfter, ScrollRow, Locations within their lines, server-safe shop and place parts 12.59 (15) |
| Storybook build | Pass (188 stories) |
| Story sweep (`npm run a11y`, as in CI) | 188 stories × light and dark: 0 violations |
| Chromium 149, the 18 new stories | 320, 390, 1440 and 200% text at 390 and 1440 (90 views): no sideways scroll, nothing past the edge |
| Firefox (headless) | The 18 × 320, 390, 1440 (54 views): clean, no console errors |
| 320px with 200% text (beyond the project's 390 bar) | The 18: nothing past the edge after the fixes |
| Geometry against `main` (`c917486`) | 170 existing stories × 390, 820, 1440, at 100% and at 200% text (510 views each): identical |
| Geometry against the branch before the fixes | 188 stories: identical at 100%; 9 views changed at 200% text, all intended |
| Forms with no script (Chromium) | ProductHeader, Cart (Enter, Remove, Update) and RatingInput post the documented names; the steppers are `type="button"` |
| Forms with no script (Firefox) | Enter in a quantity, Remove by click: same posts; key activation of buttons not drivable by BiDi (bare HTML too) |
| Script held back 3–4 s (Chromium) | After the fixes, choices, the moved size, typed quantities and stars survive hydration and post |
| React-action cart (Storybook) | One post per pause; Remove keeps focus, then moves it; Enter posts at once |
| Server render | Every part; inline styles only those the README lists; no runnable `javascript:` URL; swatches never name a file |

## Bugs found and fixed in the review
| Where | Bug | Fix |
|---|---|---|
| ProductHeader, Cart, RatingInput | Choices and quantities made before the script were replaced when it arrived | Read the form once on mount |
| ProductHeader options, RatingInput | No script: the old choice still looked chosen; no focus ring | Native `:checked` and `:focus-visible` until the script runs |
| Labels | `$&`, `$$` in names garbled accessible names | One-pass `fill` |
| Cart at 320px, 200% text | Stepper cut off, name under the total | px photo column; narrow lines stack |
| Rating | Stars ran past narrow cards | Row wraps |
| Cart | Focus lost after the last Remove with an `empty` without a heading | The empty state takes focus |
| Swatches | `url(` fetched from other sites (Chromium) | Drawn empty (security finding 1) |

## Open
- ContactForm and SignupForm lose text typed before the script (0.4.0; React Aria's text fields in
  `src/forms`): a separate fix.

## Not covered
Safari and iOS, real touch devices, screen readers, Firefox key activation, right-to-left, a real
shop backend.
