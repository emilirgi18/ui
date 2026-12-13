# Engineering Manager: wave-3

**Date:** 2026-12-13 · **Branch:** `wave-3` · **Release:** 0.3.0

## Plan: W0–W5, 17 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Setup | T0.1 Lint edge `navigation → overlays/Tooltip.js`; move `currentItemId` to `navigation/current.ts` (BottomNav re-imports) | — |
| | T0.2 Spike: Tooltip around a NavigationTree item's link; `grid-template-columns` transition; Card padding as a class-set variable. Answers in `sde/wave-3.md` | T0.1 |
| W1 Cards | T1.1 `Card`/`LinkCard` `variant`, padding variable, `CardHeader`, `CardFooter`, motion for the looks | T0.2 |
| | T1.2 `StatCard`, `ProfileCard` (stacked, row) | T1.1 |
| | T1.3 `SettingsCard` (danger pair in the contrast checker), `ListCard` (client row link) | T1.1 |
| | T1.4 Cards tests and stories | T1.2, T1.3 |
| W2 Looks | T2.1 `Tabs variant="pills"` | — |
| | T2.2 `Table density="compact"` | — |
| | T2.3 `EmptyState size`; tests and stories for W2 | T2.1, T2.2 |
| W3 Side menu | T3.1 AppShell: `collapsible`, state, toggle, placement context, grid columns, `navVariant`, `nav-strip` variant | T0.2 |
| | T3.2 SideNav strip: icons or letters, section lines, top level only, parent marking, tooltips | T3.1 |
| | T3.3 `header`/`footer` and their compact forms | T3.1 |
| | T3.4 Strip tests and stories (1440, 820, 390) | T3.2, T3.3 |
| W4 Page and settings | T4.1 `PageHeader` | T0.1 |
| | T4.2 `SettingsSection`, `SaveBar` (BottomNav offset); tests and stories | T3.1 |
| W5 Release | T5.1 Server render and link tests for every new part | W1–W4 |
| | T5.2 README, size-limit, changeset; T5.3 `check:full`, geometry against `main`, ring sweep | T5.1 |

## Risks and order
- The spike goes first: the strip's tooltips decide the fallback.
- W1 and W2 touch separate files from W3 and W4; built in this order on one branch, each batch
  green on `npm run check` before the next.
- About four to five days in all.
