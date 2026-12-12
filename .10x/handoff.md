# Handoff

**From:** QA and Security (wave 1, Phase 5) · **To:** DevOps and SRE

- **Release readiness:** ready. `npm run check:full` green (125 tests; 54 stories × 2 themes, 0 axe
  violations). Reports: `reviews/2026-12-12-wave-1-qa-report.md` and `-wave-1-security-review.md`.
- **Fixed in Phase 5:** a row toggle no longer wraps away from its label on touch screens; hrefs
  handed to React Aria rows (SideNav, Table `Row`) go through `safeHref` (a `javascript:` URL ran
  on a row click). README: CSP list corrected, new "Links from data".
- **Version:** both changesets fold into 0.1.0 (nothing was published); the spec's 0.2.0 no longer applies.
- **DevOps:** no pipeline change needed; write how wave 1 reaches main and npm (owner's call).
- **SRE:** add the two budgets and runbook entries for NavigationTree, detail rows and row links.
