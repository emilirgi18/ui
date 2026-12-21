# SDE: `/site` case clash (fix, 2026-12-21)

**Branch:** `claude/awesome-poincare-ba771c` (from `main` at `4216c1c`) · **Changeset:** patch,
`site-installs-on-macos-and-windows.md`

## The bug
`src/site/Hours.tsx` and `src/site/hours.ts` built to `dist/site/Hours.js` and `dist/site/hours.js`
(plus `.d.ts` and `.js.map`). On file systems that ignore case (macOS and Windows defaults) the
install writes both to one file: `Hours.js` then imports itself and `@emilirgi/ui/site` fails to
load. esbuild refused to bundle `dist/site/index.js` even on Linux ("No matching export in
dist/site/Hours.js for import dayRows"). Shipped since wave 2, so 0.4.0 has it.

## Decisions
- **Rename the pure module, not the component:** `site/hours.ts` → `site/opening-hours.ts`,
  `hours.test.ts` → `opening-hours.test.ts` (`git mv`). Components keep PascalCase file names; the
  helpers' only public surface is the types re-exported from `site/index.ts`, and `exports` allows no
  deep imports, so no name an app can import changes.
- **Guard in `scripts/check-dist.mjs`:** fails when two paths under `dist/` (files and folders) are
  equal ignoring case, naming both. The helpers live in `scripts/case-clashes.mjs` (`allPaths`,
  `caseClashes`, `builtName`).
- **Guard over sources:** `test/case-clashes.test.mjs` runs the same check over `src` and `bin` by
  built name (`.ts`/`.tsx` → `.js`). Comparing raw source names misses this bug: `Hours.tsx` and
  `hours.ts` only collide once built.

## Checked
- Before the rename: `npm run build` failed in check-dist with the three pairs; the source test
  failed on `src/site/hours.ts`; esbuild could not bundle `dist/site/index.js`.
- After: esbuild bundles `export * from './dist/site/index.js'` (react external);
  `find dist src -type f | awk '{print tolower($0)}' | sort | uniq -d` is empty, and so is the same
  scan of `src` by built name; `npm run check` green (563 tests, 3 new).
