# Engineering manager: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027

| Batch | Tasks |
|---|---|
| S0 Install and frame | Empty folder to a themed page from the README alone, timed; layout, header, footer, home, docs layout, theme switch; `next build` |
| S1 Docs engine | Example renderer, props extractor, coverage test, search index, content-rules test |
| S2 Main page and guides | The project's main page (owner, mid-planning); getting started and the guides, from the README |
| S3 App parts A | Foundations, forms, dates |
| S4 App parts B | Navigation, overlays, feedback, data, accounts |
| S5 Site parts | Every `/site` part |
| S6 Charts and adapter | `/charts`, React Hook Form |
| S7 Examples | Company site, dashboard, shop, accounts and booking |
| S8 Verification | The spec's checks; findings filed and fixed in 0.5.x |
| S9 Delivery | On the owner's word: GitHub repo, push; the owner imports it on Vercel |

A commit per batch in `ui-site`; a short status line to the owner between batches.

## Risks
- The work is large: S3–S6 are most of it. The coverage test shows how much is left at any time.
- A package fix blocks a page until 0.5.x is out: write the page, mark the finding, move on.
