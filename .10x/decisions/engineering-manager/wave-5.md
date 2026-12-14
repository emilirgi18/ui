# Engineering Manager: wave-5

**Date:** 2026-12-14 · **Branch:** `wave-5` · **Release:** 0.4.0, after wave 6

## Plan: W0–W4, 14 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 The price switch: radios through server render and hydration (a change before hydration kept), `:has` rule, two blocks, keyboard. Answers in `sde/wave-5.md` | — |
| | T0.2 The gallery's dialog: links first, modifier presses, focus on close to the last shown tile against React Aria's restore, arrow keys | — |
| W1 Pricing and FAQ | T1.1 `Pricing` `id`, `billing`, `yearly` (prices and buttons by period) | T0.1 |
| | T1.2 `Pricing` one plan | — |
| | T1.3 `FAQ` `layout="columns"` and `aside` | — |
| | T1.4 Tests and stories for W1 | T1.1–T1.3 |
| W2 Contact and 404 | T2.1 `ContactDetails` | — |
| | T2.2 `ContactForm` (errors, refill, focus, pending, children) | — |
| | T2.3 `NotFound`; the newsletter band (ActionBand with SignupForm) | — |
| | T2.4 Tests and stories for W2 | T2.1–T2.3 |
| W3 Logos, people, gallery | T3.1 `LogoRow variant="wall"`, `Person.bio` | — |
| | T3.2 `Gallery` (grid and mosaic, dialog, motion) | T0.2 |
| | T3.3 Tests and stories for W3 | T3.1, T3.2 |
| W4 Release prep | T4.1 Server render, README, size-limit, changeset; `check:full`, geometry against `main` at `1d503f0`, ring sweep | W1–W3 |

## Risks and order
- The spike goes first: if React resets a radio changed before hydration, the switch stays CSS but
  Pricing drops `defaultChecked` for the `checked` attribute written only on the server (recorded in
  ADR-015's terms); if React Aria's restore wins over our focus, focus is set after the overlay's
  exit (`onExitComplete`-style effect).
- W1–W3 each end green on `npm run check` and are committed before the next.
- No publish: W4 ends with the branch ready to merge into `main` on the owner's word; the 0.4.0
  Version PR waits for wave 6.
- About three days in all.
