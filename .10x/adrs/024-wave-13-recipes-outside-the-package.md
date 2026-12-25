# ADR-024: Wave 13 recipes live in the repo, outside the package, importing it by name

**Status:** Accepted
**Date:** 2026-12-25
**Feature:** wave-13
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 13 (spec `2026-12-25-wave-13-design.md`, approved) adds 17 whole pages built from existing
parts. The owner chose typed files linked from the README, not snippets and not a copy command,
and no change to the package. A recipe is useful only if it can be copied into an app unchanged
and if it keeps compiling as the parts change.

## Decision
- The recipes live in `recipes/` at the repo root: one page file each, `company.ts` (the invented
  company's facts and the sample proof), `shell.tsx` (header, breadcrumbs, footer), a story per
  page and one test file.
- They import `@emilirgi/ui` and `@emilirgi/ui/site`, the names an app writes. In the repo those
  names resolve to `src`: `recipes/tsconfig.json` (bundler resolution, as apps use, so imports
  carry no `.js`; its own `paths`), a Vite alias in Storybook and in Vitest. A test checks each alias against `package.json` `exports`, so an alias cannot point at a
  file the package does not ship under that name.
- `package.json` `files` stays `dist` and `bin`; the build's `tsconfig.build.json` does not include
  `recipes`. Nothing in `recipes/` is published or counted by size-limit.
- A recipe is server-first. A piece that needs state, or that must pass a function to a client part
  (Pagination's `href`), sits in its own small file that starts with `'use client'`.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Relative imports into `src` | No config | A copied file needs every import rewritten; `.js` paths into the source | The copy must work as is |
| Import from `dist` (self-reference) | Exactly what ships | Needs a build before typecheck and stories; stale until rebuilt | Slow loop, easy to test old code |
| A workspace package `recipes` | Real package boundary | Workspaces, a second `package.json`, install changes | Too much for files that are documentation |
| Snippets in the README | Nothing new to wire | Not typechecked, drift; 300+ more README lines | The owner chose files |

## Consequences

### Positive
- Copy a file, change the words: imports already match an app's.
- Typecheck, lint, format, the story sweep and the recipes test run over every page on every check.

### Negative
- Three places resolve the aliases (TypeScript, Storybook, Vitest); a new entry needs all three.
- npm users read the recipes on GitHub, not in the package.

### Risks
- An alias drifts from `exports`: the recipes test reads both and fails.
- A recipe leans on repo-only code: only `company.ts` and `shell.tsx` are shared, and each page says
  at its top what to bring along.

## Dependencies
- ADR-002/ADR-011 (server first, works before the script), the CSP rules in the README.
- A future copy command or published Storybook would read the same files.
