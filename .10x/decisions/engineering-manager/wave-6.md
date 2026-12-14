# Engineering Manager: wave-6

**Date:** 2026-12-14 · **Branch:** `wave-6` · **Release:** 0.4.0, waves 4–6, by merging the Version PR (#7) with the owner's word

## Plan: W0–W5, 17 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 `OnThisPage`'s marking (scroll listener or observer; the page's end; a press) and its fold (one `<details>` shown open from 1024px or two renders). Answers in `sde/wave-6.md` | — |
| | T0.2 `CookieBar`'s sticky place last on the page, its height at 390, 820, 1024 and 1440, the scroll room so a focused control never hides under it, `ActionBar` waiting | — |
| W1 Blog and articles | T1.1 The date helper (ADR-016 §4) with tests in far time zones | — |
| | T1.2 `PostList` (grid, rows, featured; the stretched-link card) | T1.1 |
| | T1.3 `ArticleHeader` (byline, the cover cut by the screen's edge, no cover) | T1.1 |
| | T1.4 `Prose` rules and the worst-case story | — |
| | T1.5 Tests and stories for W1; measured at four sizes | T1.2–T1.4 |
| W2 Legal and help | T2.1 `OnThisPage` | T0.1 |
| | T2.2 `CookieBar` | T0.2 |
| | T2.3 Tests and stories for W2 (a terms page: header, `Prose`, `OnThisPage`, the bar) | T2.1, T2.2 |
| W3 Portfolio and cases | T3.1 `ProjectGrid` (the stretched-link card from T1.2) | T1.2 |
| | T3.2 `TagFilter` | — |
| | T3.3 `CaseHeader` (facts, figures, the cover from T1.3) | T1.3 |
| | T3.4 Tests and stories for W3 | T3.1–T3.3 |
| W4 Events and jobs | T4.1 `EventList` (tile, spans, hidden full date) | T1.1 |
| | T4.2 `OpenRoles` (teams, plural counts, empty) | — |
| | T4.3 Tests and stories for W4 | T4.1, T4.2 |
| W5 Release prep | T5.1 Server render, README, size-limit, changeset; `check:full`, geometry against `main` at `6117220`, ring sweep | W1–W4 |

## Risks and order
- The spike goes first: the marking rule and the bar's scroll room shape two parts' code.
- `/site` is measured after every batch (49.48 of 52 kB). If a batch passes 52, stop and bring the
  numbers to the owner before the next batch.
- W1's date helper and card pattern feed W3 and W4, so W1 comes before them.

## Definition of done per batch
`npm run check` green; stories in both themes; measured at 1440, 1024, 820 and 390 in Chromium;
`sde/wave-6.md` and `status.md` updated; one commit per batch.
