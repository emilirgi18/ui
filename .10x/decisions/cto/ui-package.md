# CTO: ui-package

**Date:** 2026-12-11 · **Spec:** `.10x/specs/2026-12-11-ui-package-design.md`

## Problem
Emil builds web apps and dashboards for clients at Komune Studio, plus his own sites. Each
project restyles a component library (or rebuilds one) from scratch, and the design system made
for the portfolio lives inside that one repo. Projects need MUI- or antd-level coverage (forms,
overlays, menus, tables, feedback) in Emil's own look, with a brand per project.

## Build or buy
| Option | Verdict |
|---|---|
| Theme MUI or antd | No. Their look is in their structure (Material ripple, antd density); restyling fights them, the bundles are large, and Tailwind sits badly beside their CSS-in-JS. |
| shadcn/ui copied into each project | No. Copy-in has no versions: a fix in one project never reaches the others. It is also Radix-based, where the owner chose React Aria. |
| Mantine, HeroUI, Chakra | No. Each brings its own theme system and look; our tokens would be a second layer on top. |
| **React Aria Components + our tokens and Tailwind, shipped as one npm package** | **Yes.** Adobe maintains the hard part (ARIA, focus, keyboard, overlays, i18n). We own the look, which is what differs per project. |

## Tech direction
- React 19, Tailwind v4 (CSS-first tokens), TypeScript, ESM only.
- `react-aria-components` 1.x as the behaviour layer, pinned to a minor range.
- TypeScript 5.9 for the build and lint (typescript-eslint does not yet support TS 7).
- Storybook for docs, Vitest for tests, Changesets for releases, npm with provenance.

## Cost and opportunity
- v1 is about eight milestones of work. The return is every later project starting from a
  tested, accessible set instead of rebuilding one.
- Opportunity cost: time not spent on client work. Kept small by scoping v1 to the components the
  last projects actually needed, and leaving the data table, date picker and combobox to v2.

## Risks owned here
- **Dependency on Adobe's roadmap.** React Aria is Apache-2.0, widely used and versioned; if it
  stalled, our wrapper API keeps consumers insulated while we swap the inside.
- **Licensing.** The tasteskill kit used by the portfolio has no licence, so it stays out of the
  package. Everything in the package is ours or MIT/Apache-compatible.
- **Public package, single maintainer.** Semver and a changelog from day one; breaking changes
  only in a major.
