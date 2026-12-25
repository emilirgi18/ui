# Staff engineer: wave-14

**Date:** 2026-12-25

- **Touch sizes** use `pointer-coarse:` variants, as SearchField's Clear did. Nothing changes for a
  mouse, so geometry against `main` at the default pointer stays the same except where a fine-pointer
  size is wrong on its own.
- **Patterns** are written as a union with a function (`string | ((page: number) => string)`), and
  `{page}` is replaced everywhere it appears.
- **Stories:** one per new prop, in the part's existing story file. **Tests:** server render for
  string props; hydration for FileUpload; contrast in `test/contrast.test.mjs`.
- **Docs:** the README gets each prop, the dark values and the CSP note. A minor changeset for the
  wave; the README's gaps list is cut down.
