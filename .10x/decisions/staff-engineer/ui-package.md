# Staff Engineer: ui-package

**Date:** 2026-12-11

## Component pattern
```tsx
'use client'
import { Button as RACButton, type ButtonProps as RACButtonProps } from 'react-aria-components'
import { cva, type VariantProps } from 'class-variance-authority'
import { composeClass } from '../lib/compose.js'

const button = cva('base classes …', { variants: { variant: {…}, size: {…} }, defaultVariants: {…} })

export type ButtonProps = RACButtonProps & VariantProps<typeof button>

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return <RACButton data-slot="button" {...props} className={composeClass(className, button({ variant, size }))} />
}
```
- `composeClass(className, base)` accepts a string or RAC's `(renderProps) => string` and merges with
  `cn` so the consumer's class wins.
- States are styled with Tailwind data variants (`data-hovered:bg-…`, `data-focus-visible:outline-…`,
  `data-disabled:opacity-50`), never with JS state.
- Every root and named part has `data-slot`. Names are kebab-case and public (ADR-004).
- `ref` is an ordinary prop (React 19); no `forwardRef`.
- Exports: the component and its `…Props` type, from the group's `index.ts`, re-exported by the entry.

## Cross-cutting
- **Focus ring:** one style everywhere: `outline-2 outline-offset-2 outline-focus`, shown on
  `data-focus-visible` (RAC) or `:focus-visible` (plain elements).
- **Touch size:** interactive controls ≥ 44px tall on coarse pointers (`pointer-coarse:` variant
  in base.css); `sm` sizes stay 44px tall there.
- **Disabled:** `data-disabled` → 50% opacity, `cursor-not-allowed`; never removes focusability
  where RAC keeps it.
- **Invalid:** `data-invalid` → `border-danger`; FieldError text in `text-danger`, linked by RAC.
- **Strings:** no built-in copy beyond screen-reader defaults (English), each a prop.
- **Server safety:** a module without hooks or RAC has no directive and no browser globals at the
  top level.

## Tooling
- ESLint 10 flat config: `typescript-eslint` strict, `eslint-plugin-react-hooks`,
  `eslint-plugin-jsx-a11y` (recommended). Prettier: 2 spaces, single quotes, no semicolons, 110
  columns (the portfolio's style).
- Scripts: `build`, `typecheck`, `lint`, `format`, `test`, `storybook`, `build-storybook`,
  `a11y` (the sweep), `size`, `check` (everything a PR needs, in order).

## Reuse from the portfolio
Port, de-portfolio, and re-test: `cn` (extended token list), Wrap, Grid/Col, Heading/Text/Label/
VisuallyHidden, Button family (moved onto RAC), TextLink, ArrowIcon, Photo, IconTile, Mark, and the
patterns that become site sections. Drop the kit hook classes (`btn`, `btn--primary`) from the
package; the portfolio adds them back through `className` while it still loads the kit (M7).
