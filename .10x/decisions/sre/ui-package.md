# SRE: ui-package

**Date:** 2026-12-12

## Targets
| Target | Measure |
|---|---|
| main is always releasable | CI green on main; a red main is fixed before anything else merges |
| No accessibility regressions | axe sweep 0 violations, light and dark: a release blocker |
| No weight creep | size-limit budgets: a release blocker; raise a budget only in its own reviewed change |
| Security advisories | runtime dependency advisory patched within 7 days, critical within 2 |
| Upstream | React Aria minor upgrades reviewed within a month (pinned with `~`) |

## Signals
GitHub Actions (CI and release), Dependabot PRs and alerts, private vulnerability reports, issues,
npm weekly downloads. There is no runtime to monitor and no on-call.

## Runbook
- **A release breaks a consumer.** Reproduce with the tarball in a scratch app. Deprecate the
  version (`npm deprecate`), fix with a patch changeset, publish, and reply on the issue with the fix
  version.
- **Dependency advisory.** `npm audit --omit=dev`. If a runtime dependency is affected, update it,
  run `npm run check:full`, release a patch, and deprecate affected versions if exploitable.
- **React Aria upgrade.** Take the grouped Dependabot PR; run `check:full`; read its changelog for
  render-prop and data-attribute changes (our `hovered:`, `pressed:`, `focus-ring:` variants and the
  motion selectors depend on them); look at the side-by-side stories.
- **React Aria marks Toast stable.** Write an ADR superseding ADR-007 if moving to it is worth it.
- **Tailwind major.** Check `@theme static`, `@custom-variant` and `@utility` in tokens.css and
  base.css, the `@source` instructions, and tailwind-merge's support.
- **A theme fails contrast.** `npx ui-contrast <theme.css>` names the pair; fix the token, never the
  threshold.
