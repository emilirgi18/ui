# Handoff

**From:** Architect and Staff Engineer (Phase 2) · **To:** Engineering Manager and Senior Engineer

- ADRs 001–006 in `.10x/adrs/`: React Aria base; tsc per-file build with exact `"use client"`;
  role tokens light-by-default with `.dark`; motion in `motion.css`; Storybook + Vitest + axe +
  real-browser sweep; Changesets release.
- Layout and boundaries: `decisions/architect/ui-package.md`. Code pattern and tooling:
  `decisions/staff-engineer/ui-package.md`.
- ADR-007 (Toast) is due when M4 starts.
- Playwright's Chromium is installed locally at `~/.cache/ms-playwright/chromium-1228` (for the
  a11y sweep); CI uses the runner's Chrome.
