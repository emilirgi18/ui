# Handoff

**From:** SDE (wave 1, Phase 4) · **To:** QA and Security

- **Built:** the 13 wave 1 items; see `decisions/sde/wave-1.md` (files, deviations, limits).
- **Test:** `npm run check:full` is green (119 tests; 54 stories × 2 themes, 0 axe violations).
- **QA, please also:** compare the site page geometry on `main` and `wave-1` at 390, 820 and 1440
  (the header's centring changed); try hover intent and the drawer in a real browser.
- **Security, please look at:** the new document listeners (cleanup), link targets from data
  (`SideNav`, menus, footer), and the CSP note (React Aria's `--tree-item-level` style).
