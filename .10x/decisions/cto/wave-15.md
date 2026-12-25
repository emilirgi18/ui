# CTO: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027

- **Build it, as its own app.** It is the install test, the real-use test for 0.5.0's new parts and,
  once on Vercel, the first production project on the package (ADR-008). Nothing off the shelf does
  all three.
- **0.5.0 first.** The owner published it so the site installs from npm from day one. 1.0.0 follows
  the site going live with its fixes in.
- **Cost.** About 250 pages and four apps: the biggest wave yet, in ten committed batches. Next.js,
  Tailwind and Shiki are the site's dependencies, never the package's.
