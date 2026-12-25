# Architect: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027

- **Routes:** `/`, `/docs/<group>/<part>` and the guides, `/docs/changelog`, `/examples/<app>/…`
  with a Code view per app. Pages are Server Components, built static where they can be.
- **Content:** one MDX file per docs page. It imports its example files and renders
  `<Example of={…} file="…" />` (the part, then its coloured code) and `<Props of="Select" />`.
- **Build data:** a script writes `props.json` from the installed package's `.d.ts` and a search
  index from the MDX headings, before `next build`.
- **Boundaries:** example files that hold state start with `'use client'`; everything else stays on
  the server, so the docs also show what runs where.
- **Failure modes:** an export without a page fails the coverage test; a type the extractor cannot
  read fails the build, never prints an empty table; an example that throws fails `next build`.
