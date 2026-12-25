# Staff Engineer decisions

Standards for all code here:
- TypeScript strict, `noUncheckedIndexedAccess`, ESM with `.js` import extensions (ADR-002).
- One component per file; its story and test beside it (`Button.tsx`, `Button.stories.tsx`,
  `Button.test.tsx`).
- `npm run check` must pass before any commit.

| Feature | File |
|---|---|
| ui-package | [ui-package.md](ui-package.md) |
| wave-1 | [wave-1.md](wave-1.md) |
| wave-2 | [wave-2.md](wave-2.md) | Decided 2026-12-12 (ADR-012) |
| wave-3 | [wave-3.md](wave-3.md) | Patterns set 2026-12-13 |
| wave-4 | [wave-4.md](wave-4.md) | Patterns set 2026-12-14 |
| wave-5 | [wave-5.md](wave-5.md) | Patterns set 2026-12-14 |
| wave-6 | [wave-6.md](wave-6.md) | Patterns written 2026-12-14 |
| wave-7 | [wave-7.md](wave-7.md) | Patterns written 2026-12-20 |
| wave-8 | [wave-8.md](wave-8.md) | Files, tests, stories and slots for wave 8; one shared drag-handle menu |
| wave-9 | [wave-9.md](wave-9.md) | Files, tests, stories for wave 9; one form shape with ContactForm; `useHydrated` for after-script changes |
| wave-10 | [wave-10.md](wave-10.md) | Files, tests, stories for wave 10; one form shape; text never HTML from search; one dark token block |
| wave-11 | [wave-11.md](wave-11.md) | One form shape shared in `account/form-parts`; autocomplete tokens everywhere; `pattern` only through `escapePattern` |
| wave-12 | [wave-12.md](wave-12.md) | Layers as component + pure `prepare`; x as fractions, y in pixels; static class lists; no randomness or measuring on the server |
| wave-13 | [wave-13.md](wave-13.md) | Recipe file header, tokens only, no `style` prop, unslop's signs checked on every page; wiring in four configs |
| wave-14 | [wave-14.md](wave-14.md) | `pointer-coarse:` sizes; `string \| function` patterns with `{page}`; a story per prop |
| wave-15 | [wave-15.md](wave-15.md) | Docs site habits: strict TS, Vitest, the ui repo's Playwright and axe, the recipes' content rules, findings in the SDE note |
