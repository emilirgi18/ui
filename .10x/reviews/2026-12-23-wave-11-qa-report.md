# QA report: @emilirgi/ui wave 11

**Date:** 2026-12-23 · **Branch:** wave-11 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint, format | Pass |
| Tests | 816 passed (751 at the start of the wave; none removed or changed) |
| check-dist | 107 client modules, 132 server-safe, exports complete |
| Size (brotli) | App set 243.08 (line 244, under the owner's 260); sign-in forms 28.88 of 30; account and security 29.48 of 31; billing and team 30.59 of 32; the server-safe groups 12.03 of 13 and 12.66 of 14 |
| Storybook build and sweep (`npm run check:full`) | 234 stories × light and dark: 0 violations |
| Chromium, the 24 wave 11 stories | 320, 390, 1440 and 200% text at 390 and 1440 (120 views): no sideways scroll or spill |
| Firefox (headless) | The 24 × 320, 390, 1440 (72 views): clean, no console errors |
| Geometry against `main` | 630 views at 100% and at 200% text: identical apart from the clock-driven status line |
| Forms with no script (Chromium, JavaScript off; Firefox) | Every account form posts its documented names with `formFields`; the browser holds back a short password, unticked terms, an empty code and a wrong confirm word |
| Script held back 2.5 s (Chromium) | Typed, ticked and chosen values kept in sign-in, sign-up, code, password change, confirm, plan picker, invite and members (after the fix) |
| Touch (coarse pointer, 390px) | Every control outside running text 44px or more |
| Keyboard | A ring on every Tab stop in the 24 stories |
| Server render | Every part with `javascript:` links, no `style` attribute but Meter's, empty and bad data |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| MemberList | A role chosen while the page loaded lost its Save button once the script ran | Each role is its own form and reads its select as it mounts; a hydration test |
| PlanCard | A trial or cancellation with no date read "Trial ends " | "Trial" and "Cancels at the end of the period" |
| InvoiceList | The hidden "View" header widened the page at 320 with 200% text | The scroll box is positioned |
| PlanPicker | Every price showed: a utility's `display` beat the switch | No display utility on prices |
| Account forms | React Aria's Checkbox lost a tick made before the script | Native checkboxes |

Earlier batch fixes (code box height, a story's link contrast, the "To do:" space, the badge and
select at 320 with 200% text) are in `decisions/qa/wave-11.md`.

## Open
- React Aria's Checkbox in the main forms loses a tick made before the script (since wave 1).
  **Update 2026-12-23:** fixed on `wave-11`, with Switch, CheckboxGroup, RadioGroup and TimeSlots
  (`decisions/sde/fix-choices-before-script.md`).

## Not covered
Safari and iOS, real touch devices, screen readers, right-to-left, password managers' save
prompts, a real server.
