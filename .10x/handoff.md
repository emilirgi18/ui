# Handoff

**From:** SDE (Phase 4) · **To:** QA and Security (Phase 5)

- Built: everything in `decisions/sde/ui-package.md` (M0–M7), deviations and tech debt listed there.
- To test: `npm run check:full` (typecheck, lint, format, 85 tests, contrast, build, check-dist,
  publint, attw, size, Storybook build, axe sweep of 39 stories in light and dark), the tarball install
  test (Next 16.5 app), the portfolio branch `feat/ui-package` with the tasteskill gate.
- To review: what ships in the tarball, the release workflow and its credentials, link and
  `style`-attribute behaviour (CSP), the toast's live regions.
