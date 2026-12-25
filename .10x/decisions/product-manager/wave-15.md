# Product manager: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027

## Who it is for
- The owner and the next project at Komune Studio: a place to look up any part, copy its code and
  see it in a real page.
- Anyone on npm deciding whether to use the package.

## Done means
- Every export of every entry has a page (or a place on its parent's page), with a live example,
  its code and a props table; the coverage test proves it.
- Four example apps run under `/examples`, each with its code viewable.
- The install from an empty folder to a themed form and dialog took under 10 minutes from the
  README alone, or the README is fixed until it does.
- The checks in the spec pass; the findings for the package are filed and fixed in 0.5.x.
