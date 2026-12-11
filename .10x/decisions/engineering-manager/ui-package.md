# Engineering Manager: ui-package

**Date:** 2026-12-11 · Tasks are at most half a day. Each milestone ends in a commit with
`npm run check` green and the status file updated.

| # | Task | Depends on | Size |
|---|---|---|---|
| **M0** | **Toolchain, tokens, docs shell, CI** | | |
| 0.1 | package.json (exports, peers, scripts), tsconfig (build + typecheck), MIT LICENSE, README stub | – | S |
| 0.2 | ESLint, Prettier, Vitest + jsdom setup, axe helper | 0.1 | S |
| 0.3 | `tokens.css` light + dark, `base.css`, `motion.css` skeleton, `site.css`, `styles.css`; `cn`, `composeClass` | 0.1 | M |
| 0.4 | `contrast.mjs` (bin) + token contrast test | 0.3 | M |
| 0.5 | `copy-css.mjs`, `check-dist.mjs`, build script; publint, attw, size-limit | 0.1 | S |
| 0.6 | Storybook with Tailwind, theme toolbar, Install / Theming / Colours pages | 0.3 | M |
| 0.7 | `a11y-stories.mjs` real-browser sweep | 0.6 | M |
| 0.8 | GitHub Actions CI + Changesets config + release workflow | 0.5 | S |
| **M1** | **Foundations** | M0 | |
| 1.1 | Wrap, Grid/Col, Stack; Heading, Text, Label, VisuallyHidden | | S |
| 1.2 | Button, IconButton (RAC), ButtonLink (RAC Link), ButtonRow, ArrowIcon, TextLink | | M |
| 1.3 | Photo, IconTile, Mark | | S |
| **M2** | **Form inputs** | M1 | |
| 2.1 | Field parts (Label, Description, FieldError), TextField, TextArea | | M |
| 2.2 | Checkbox, CheckboxGroup, RadioGroup, Switch | | M |
| 2.3 | Select (with Popover + ListBox) | M3.1 Popover | M |
| **M3** | **Dialogs and menus** | M1 | |
| 3.1 | Popover, Tooltip | | M |
| 3.2 | Dialog (modal), Drawer (sheet from a side) | | M |
| 3.3 | DropdownMenu (Menu, items, sections, separators) | 3.1 | M |
| **M4** | **Navigation and feedback** | M1 | |
| 4.1 | ADR-007 Toast; Toast queue + region | | M |
| 4.2 | Tabs, Breadcrumbs, Pagination | | M |
| 4.3 | Alert, Spinner, Skeleton, ProgressBar | | S |
| **M5** | **Data display** | M1 | |
| 5.1 | Badge, Avatar, Card | | S |
| 5.2 | Table (static, sortable columns) | | M |
| **M6** | **Site sections** | M1 | |
| 6.1 | Section/Group + `site.css`; SectionHead, RuledList, TimelineList | | M |
| 6.2 | SiteHeader, PhotoHero, MediaCard, Closing | | M |
| **M7** | **Release and first user** | M0–M6 | |
| 7.1 | README (install, theming, motion opt-out), changeset for 0.1.0 | | S |
| 7.2 | `npm pack` install test in a scratch Next 16 app (form + dialog, Server Component import) | | M |
| 7.3 | Portfolio migration on a branch, tasteskill gate passes (done as a trial; dropped by the owner, ADR-008) | 7.2 | L (split by section) |

Order: M0 → M1 → M3.1 (Popover, needed by Select) → M2 → rest of M3 → M4 → M5 → M6 → M7.

## Risks and unknowns (front-loaded)
- Directive preservation and Tailwind scanning of `dist` are proven in M0 (check-dist) and M7.2
  (install test); if either fails, back to ADR-002.
- RAC Toast API stability: decided at 4.1.
- Portfolio migration may surface layout differences; done on a branch, checked with its gate.
- npm publish waits for the owner's `emilirgi` scope (not on the critical path for 0.x testing).
