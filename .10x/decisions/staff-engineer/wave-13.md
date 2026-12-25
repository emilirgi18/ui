# Staff engineer: wave-13

**Date:** 2026-12-25

## Patterns
- A recipe file starts with a comment: what the page is, which parts it shows, what to bring along
  (`company.ts`, `shell.tsx`, a client file), and where the app wires it (an action, a query).
- Classes only from the package's tokens and utilities (`wrap`, `text-ink`, `rounded-panel`,
  `--card-gap` ...); no `style` prop in a recipe; no new colours; no arbitrary values off the 4px
  grid.
- Server-first: no hook in a page file. State goes to a `-client.tsx` file with `'use client'`.
- Headings one level at a time, one `h1` per page (the hero's or NotFound's), landmarks from the
  shell.
- Links: relative, `https:` or `mailto:` on `.example`. No phone numbers, no house numbers, no
  postcodes.

## Craft (unslop)
Every page is checked against unslop's signs before it is called done: no emoji, no exclamation
marks, no greeting headline, no hype words, no uppercase tracked labels, no gradient or glow, one
number format, one bright moment per screen at most (the product preview, the calculator's total),
everything else quiet. The direction lives in `decisions/product-manager/wave-13.md`.

## Wiring
`recipes/tsconfig.json` (bundler resolution, `paths`; `npm run typecheck` runs it too), `.storybook/main.ts` (stories glob, Vite alias),
`.storybook/preview.css` (`@source '../recipes'`), `vitest.config.ts` (`include`, alias). ESLint and
Prettier already cover the repo root.
