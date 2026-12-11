# ADR-002: Build with tsc, one file per module; entry points; keeping "use client"

**Status:** Accepted
**Date:** 2026-12-11
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Consumers are mostly Next.js 16 apps with Server Components. Interactive components must carry a
`"use client"` directive at the top of their module in the published files, while layout and type
components should stay usable as Server Components. Bundlers commonly strip or hoist directives.
The package also ships CSS that the consumer's Tailwind compiles (it holds `@theme`,
`@custom-variant` and `@utility` rules), so CSS is published as source, not compiled.

## Decision
- **Emit with `tsc`** (TypeScript 5.9, `module`/`moduleResolution: nodenext`, `"type": "module"`):
  one `.js` and one `.d.ts` per source module under `dist/`. No bundler. A module's directive is a
  plain statement, so `tsc` keeps it exactly where the source has it. Source imports use explicit
  `.js` extensions, as Node ESM requires.
- **`"use client"`** sits at the top of every module that uses RAC, state, effects or context, and
  nowhere else. A test reads every `dist/**/*.js`: a module that imports
  `react-aria-components` or a React hook must start with the directive.
- **Entry points** (`package.json` `exports`):
  | Path | File | Holds |
  |---|---|---|
  | `@emilirgi/ui` | `dist/index.js` | the app set: foundations, forms, overlays, navigation, feedback, data |
  | `@emilirgi/ui/site` | `dist/site/index.js` | page sections; imports from the app set only through relative paths inside `dist` |
  | `@emilirgi/ui/styles.css` | `dist/styles.css` | tokens + base + motion (the default) |
  | `@emilirgi/ui/tokens.css`, `base.css`, `motion.css` | `dist/*.css` | the three parts, for a site that brings its own motion or base |
  | `@emilirgi/ui/site.css` | `dist/site.css` | the one-screen section rhythm and hero geometry the site sections stand on |
  The entry files are barrels without a directive; each component module carries its own.
- **CSS is copied as written** (`scripts/copy-css.mjs`). Classes the components use are found by
  the consumer's Tailwind through `@source "../node_modules/@emilirgi/ui/dist"`.
- `sideEffects: ["**/*.css"]`, ESM only, `engines.node >= 20`.
- Checked on every PR: `publint` and `@arethetypeswrong/cli` (`--profile esm-only`).

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| tsdown (rolldown) with `unbundle` | Fast, can bundle CSS, one tool | Directive and dts handling depends on plugin versions (0.x); more moving parts | `tsc` gives the same per-file output with no plugin risk |
| tsup (esbuild) bundle per entry | Common | Bundling strips `"use client"` or forces it on everything, including server-safe layout | Breaks the Server Components story |
| Mark whole entries `"use client"` | Simple | Every import becomes a client component, more JS in Server Components apps | Avoidable |
| Ship TS source, consumer transpiles | No build | Needs `transpilePackages`, slower installs, unusable outside Next | Spec says compiled JS with types |

## Consequences
### Positive
- Output mirrors source; easy to debug in consumers. Directives are exact. Types are free.
### Negative
- `.js` extensions in source imports. Many small files (bundlers do not mind).
### Risks
- Consumer forgets `@source` → components render unstyled. Mitigation: README step 1, the M7
  install test, and a Storybook "Install" page.

## Dependencies
- ADR-003 defines what `tokens.css` holds; ADR-004 what `motion.css` holds.
