# Senior engineer: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027

- **S0:** `npm init` in an empty `~/Documents/ui-site`, then the README's install section word for
  word (`next`, `react`, `react-dom`, `@emilirgi/ui@0.5.0`, Tailwind 4 and its PostCSS plugin,
  TypeScript and types). Note the clock at the start, each step the README leaves out, and the
  minute a themed form and dialog render. Then `next build` and `next start`.
- **Example renderer:** `<Example of={Component} file="forms/select/basic.tsx" />` renders
  `<Component />` and reads `examples/forms/select/basic.tsx` with `fs` in a Server Component;
  Shiki with a light and a dark theme gives the HTML CodeBlock takes.
- **Props extractor:** `ts.createProgram` over the package's entry `.d.ts` files; for each exported
  component, the first parameter's type, its properties with types printed by the checker, optional
  flags and JSDoc text. Inherited React Aria props are folded under one "and React Aria's …" line.
- **Coverage test:** `Object.keys(await import(entry))` for every entry against the pages' front
  matter (`parts: [Select, SelectItem, SelectSection]`).
