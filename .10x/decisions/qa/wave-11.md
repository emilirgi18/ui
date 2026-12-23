# QA: wave-11

**Date:** 2026-12-23 · **Branch:** `wave-11` · **Verdict:** Pass; ready to merge on the owner's word

## Risk profile
Sign-in, password, code, deletion and team forms: a form that loses a field, posts the wrong one,
leaks a password back into the page, blocks a valid post or breaks before the script fails people
at the door of an app. Billing and team parts show money and roles, where a wrong word or a lost
change misleads. Every other part of the package must look and work the same (main entry).

## Strategy
- **Unit and integration (jsdom):** each form's posted fields, autocomplete tokens, errors and
  focus; PasswordField's rules, Show, Caps Lock; OneTimeCode's cleaning and `onComplete`; the
  confirm pattern against the browser's `v` flag; copy, download and the avatar preview; a
  hydration test for a role chosen before the script; axe in each.
- **Server render:** every part to HTML with `javascript:` links, no `style` attribute (Meter's
  width aside), a password never written back, the forms that work before the script; empty and
  bad data.
- **Real browsers (dist, a small server):** every form posted with JavaScript off in Chromium and
  with no script in Firefox; the hydration harness with the script held back 2.5s.
- **Stories:** probes per batch in Chromium and Firefox at 320 (100% and 200%), 390 and 1440;
  sweeps at five sizes; touch targets on a coarse pointer; a ring on every Tab stop; dark theme
  looked at; axe over every story in both themes.
- **Regression:** geometry of all 210 existing stories at 390, 820 and 1440, 100% and 200% text,
  against `main`; existing test files unchanged.

## Gates (spec §5)
| Gate | Result |
|---|---|
| Unchanged by default | Geometry identical but the clock-driven status line; existing test files only gained lines |
| Before the script | Every form posts its listed fields in Chromium (JS off) and Firefox; ConfirmDelete posts only on the word; the picker's prices follow the interval; typed, ticked and chosen stays (after the MemberList fix) |
| Password managers | Tokens on every field; `username` beside every new password; no password in server HTML after a failed post |
| OneTimeCode | "123 456" and "123-456" give "123456"; `onComplete` once per code; boxes aligned ≤0.1px in Chromium and Firefox at 100% and 200%, 320px |
| PasswordField | Rules tick and are read as the description; Show keeps caret and focus; Caps Lock note comes and goes |
| Focus | First field in error takes focus; a ring on every Tab stop; 44px targets on touch |
| Browsers | No sideways scroll, spill or console errors (favicon aside) |
| Release | Minor changeset; merge and push wait for the owner |

## Bugs found and fixed in the wave
- W1: code boxes 33px tall for 8 boxes at 320 with 200% text (44px floor); the AuthLayout story's
  footer link failed contrast (TextLink; README note).
- W2: React Aria's Checkbox wrote a `style` attribute and lost a tick made before the script
  (native checkbox in the account forms).
- W3: the hidden "To do:" ran into the step's title.
- W4: the invoice table's hidden header escaped its scroll box at 320 with 200% text; every price
  showed (a utility beat the switch's layer); the plan badge and the role select ran past the edge
  at 320 with 200% text; UsageMeters was marked client without need.
- W5: MemberList lost Save once the script ran after a role was chosen before it.
- Verification: PlanCard read "Trial ends " with no date (now "Trial", and "Cancels at the end of
  the period").

## Open
- React Aria's Checkbox in the main forms (not the account forms) writes a `style` attribute on its
  hidden input (since wave 1; the README lists it for CSPs). The tick it lost before the script is
  fixed, 2026-12-23, with Switch, CheckboxGroup, RadioGroup and TimeSlots
  (`decisions/sde/fix-choices-before-script.md`).
- Not covered: Safari and iOS, real touch devices, screen readers, right-to-left, real password
  managers' save prompts, a real server.
