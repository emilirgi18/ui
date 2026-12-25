# Staff engineer: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027

- **Same habits as the ui repo:** TypeScript strict, ESLint, Prettier with the ui repo's settings,
  Vitest for the extractor and the coverage test.
- **Browser checks reuse the ui repo's Playwright and axe** from its `node_modules`, run against the
  site's built pages, so the site adds no test browser.
- **Content rules from the recipes:** invented people and places, `.example` contacts, no phones, no
  house numbers, no `!`, no emoji; a test reads every example and page for them.
- **Findings** for the package are written to `decisions/sde/wave-15.md` as they come, each with the
  part, what was missing and the fix, and fixed in the ui repo on their own branch.
