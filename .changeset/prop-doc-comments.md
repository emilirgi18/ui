---
'@emilirgi/ui': patch
---

Every prop the package declares has a doc comment, so an editor's hover and the docs site's props
tables say what each one does, its values and its default. Before, 589 of the 1,435 props declared
in the package had none: 996 of the 2,177 rows in the site's tables gave a type and no words (most
often `className`, `labels`, `locale` and the charts' shared options). `Button`'s and `ButtonLink`'s
`variant`, `size` and `stretch` and `Badge`'s `tone`, `variant` and `size` had comments in the
source that the published types lost: `ButtonVariantProps` is now an interface that keeps them,
with the same values as before. No other type changed. `npm run check` now runs `docs:check` after
the build: it reads the published types and fails on a prop with no doc comment, and
`npm run docs:check -- --list` names each one by source file and type.
