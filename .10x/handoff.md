# Handoff

**From:** SDE (wave 4 built) · **To:** QA and Security

- **Wave 4:** all 21 items on branch `wave-4`, W0–W6 committed. What was built and every deviation:
  `decisions/sde/wave-4.md`. ADR-014 governs the brand scope, the see-through header and
  `--announce`.
- **Checked:** `npm run check:full` (250 tests; a11y 112 stories × 2 themes, 0 violations),
  geometry of all 89 existing stories against 0.3.0 (unchanged), the ring sweep, the new stories
  at 1440, 1024, 820 and 390.
- **To review:** the links and URLs the new parts take (SignupForm's action, VideoFrame's sources,
  menu cards, the bar's link, FeatureGrid list titles, quote `cite`s, the minimal footer); the
  scroll-driven header with reduced motion and `data-motion="off"`; the a11y script's changed wait.
- **Release:** 0.4.0 ships after wave 6; the changeset is in. Merge and push only on the owner's word;
  no publish.
