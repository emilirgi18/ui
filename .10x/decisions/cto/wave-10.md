# CTO: wave-10

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-10-design.md` (approved 2026-12-21,
"Spec is a go")

## Problem
`/site` builds a company's pages, a shop and a place, but a product's docs, its help centre and its
updates are hand-built: a docs layout, code with a copy button, search, a changelog, a status page,
a theme and language switch, cookie settings. These are where sites most often break for keyboard
and screen-reader users. Copy buttons say nothing, status is shown by colour alone, search results
arrive out of order, and theme switches flash or lose the choice. They also break before the
page's script loads.

## Build or buy
| Option | Verdict |
|---|---|
| A hosted search widget (Algolia DocSearch and the like) | No. A third-party script and its requests; the package fetches nothing. An app can still feed our dialog from Algolia through `onSearch`. |
| A docs framework (Docusaurus, Nextra, Starlight) | No. A whole site generator, not parts; its own look and routing. |
| Highlighting inside the package (Shiki, Prism) | No. Shiki is large and runs best at build time; the app highlights and passes HTML (roadmap, owner). |
| A hosted status page or cookie platform | No. Outside scripts and storage; the app keeps the data and the choices. |
| **Our own parts on React Aria (installed) and `/site`'s blocks, forms posting to the app** | **Yes.** Any docs pipeline, search backend and status source fits: every part takes the app's data and posts to the app's action. |

## Tech direction
- Everything in `/site` (owner); the line rises by what the wave adds, asked again past 120 kB
  (owner).
- **Measured** with esbuild on today's `dist` (brotli; size-limit reads about 7% lower): `/site`
  104.87 kB. Adding CommandPalette takes it to 124.73 (+19.86). React Aria's ListBox alone adds
  15.3, Autocomplete with Menu 16.7, ComboBox 24.5. Modal and Dialog add nothing, since Gallery's
  dialog already has them. Switch adds 1.2, SegmentedControl 2.1, and SearchField, Pagination,
  LinkCard and Badge together 1.9.
- **So the search dialog is built on the dialog `/site` already has, with results as links**, not on
  CommandPalette. The visitor gets the same: Ctrl+K, results as they type, arrows between results.
  Results stay real links, so a new tab and middle click work. Expected `/site` after the wave:
  about 108–112 kB on size-limit's reading, under the owner's 120. ADR-021 records it, as a change
  from the spec's "Built on CommandPalette".
- No fetch, no storage, no cookies; no new dependency.
