# ADR-008: The homepage stays standalone

**Status:** Accepted (amends the version rule of ADR-006)
**Date:** 2026-12-12
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer), owner's decision

## Context
M7.3 moved the portfolio homepage (vercel-web-revamped) onto the package on a branch,
`feat/ui-package`. Tokens, base styles, section geometry, layout and type primitives, SectionHead and
RuledList came from the package. The kit-bound pieces stayed local, and the tasteskill gate passed.
The branch committed the packed tarball (`vendor/emilirgi-ui-0.0.0.tgz`) into the homepage repo,
because the package is not on npm yet. The owner chose to keep the two repositories split: the
homepage does not depend on the package.

## Decision
- The homepage keeps its own components and styles. The `feat/ui-package` branch is deleted (last
  commit f8645c2). Nothing from the package is in the homepage's git.
- The package's "real use" criterion is met by evidence, not by the homepage running on it: the
  trial migration built and passed the gate with no change in JS weight or page geometry. The packed
  tarball also passed the install test in a fresh Next 16.5 app.
- 1.0.0 (ADR-006 said "after the portfolio runs on it") now follows the first project in production
  on the package, with the owner's npm scope published.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Keep the branch, install from npm after 0.1.0 | The homepage dogfoods the package | Ties the homepage's releases to the package's | Owner chose a clean split |
| Keep the branch with the vendored tarball | Works today | A binary in the homepage's git; two copies of the truth | Owner chose a clean split |

## Consequences
### Positive
- Each repository ships on its own schedule; the homepage carries no package binary or dependency.
### Negative
- About ten small primitives exist twice (homepage and package) and can drift.
- No production site exercises the package until a project adopts it.
### Risks
- The homepage keeps its dark `line-strong` at 32% ink (2.7:1 on its ground). The package uses 40%
  (3.6:1). A homepage change, if wanted.

## Dependencies
- Amends ADR-006 (version rule). ADR-003's note that "the portfolio migrates by setting
  `class="dark"`" no longer applies.
