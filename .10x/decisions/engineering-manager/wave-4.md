# Engineering Manager: wave-4

**Date:** 2026-12-14 · **Branch:** `wave-4` · **Release:** 0.4.0, after waves 5 and 6

## Plan: W0–W6, 21 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Setup | T0.1 Tokens: `.ground-brand`, the captured `--ground-brand` pair, `over-ink` and `over-fade`; the contrast pair and the button pair's label | — |
| | T0.2 Spike: the scroll-driven switch (viewport units in `animation-range`, the token switch, `@supports`), `--announce` from `:has`; MDN support. Answers in `sde/wave-4.md` | T0.1 |
| W1 Shared | T1.1 `SignupForm` (URL and function actions, pending, message, hidden label) | T0.1 |
| | T1.2 `VideoFrame` (press to play, loop with pause, captions, rest under reduced motion) | — |
| W2 Heroes | T2.1 Hero marker: `data-hero` on PhotoHero, `calm="centre"` | — |
| | T2.2 `SplitHero` | T2.1 |
| | T2.3 `CentredHero` (type only, with a visual) | T2.1 |
| | T2.4 Hero tests and stories (with SignupForm and VideoFrame) | T1.1, T1.2, T2.2, T2.3 |
| W3 Header | T3.1 `SiteHeader over`, the fade on the photo hero | T0.2, T2.1 |
| | T3.2 `AnnouncementBar` and the `--announce` offsets | T0.2 |
| | T3.3 Menu cards (`NavItemMenu.cards`); tests and stories for W3 | T3.1, T3.2 |
| W4 Features and quotes | T4.1 `FeatureGrid layout="list"`, `SectionHead align="centre"`, `Steps variant="line"` | — |
| | T4.2 `FeatureRows`, `FigureBand` | — |
| | T4.3 `Quote variant="pull"` and `logo`, `QuoteRow` | — |
| | T4.4 Tests and stories for W4 | T4.1–T4.3 |
| W5 Closing | T5.1 `Closing` `ground`, `photo`, `aside` | T0.1 |
| | T5.2 `ActionBand`, `SiteFooter variant="minimal"`; tests and stories for W5 | T5.1 |
| W6 Release prep | T6.1 Server render for every new part; T6.2 README, size-limit, changeset | W1–W5 |
| | T6.3 `check:full`, geometry against 0.3.0, ring sweep | T6.2 |

## Risks and order
- The spike goes first: if viewport units fail in `animation-range`, the switch moves to a named
  view timeline on the hero (`view-timeline` on `[data-hero=photo]`), still CSS.
- W1–W5 each end green on `npm run check` and are committed before the next.
- No publish: W6 ends with the branch ready to merge into `main` on the owner's word; the 0.4.0
  Version PR waits for waves 5 and 6.
- About five to six days in all.
