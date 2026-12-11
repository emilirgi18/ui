# SDE: ui-package, what was built

**Date:** 2026-12-12 · **Commits:** 614c34e (M0) … 0261649 (M7)

## Built
| Milestone | Modules |
|---|---|
| M0 | Toolchain (tsc ESM build, ESLint 10, Prettier, Vitest + jsdom + axe, Storybook 11, publint, attw, size-limit, Changesets), `tokens.css`, `base.css`, `motion.css`, `ui-contrast` CLI, CI and release workflows |
| M1 | Wrap, Grid/Col, Stack, Heading, Text, Label, VisuallyHidden, Button, ButtonLink, IconButton, ButtonRow, buttonVariants/buttonProps, TextLink, Photo, IconTile, Mark, ArrowIcon |
| M2 | Field parts, TextField, TextArea, Select (+Item, Section), Checkbox (+Group), RadioGroup/Radio, Switch |
| M3 | Popover, Tooltip, Dialog (dialog and alertdialog), Drawer, DropdownMenu (items, sections, separators, submenus) |
| M4 | Tabs, Breadcrumbs, Pagination, Alert, Toast (queue + region, ADR-007), Spinner, Skeleton, ProgressBar |
| M5 | Badge, Avatar (+Group), Card, LinkCard, Table (sorting, selection, row actions) |
| M6 | `@emilirgi/ui/site`: Section, SectionGroup, SectionFill, SectionHead, RuledList, TimelineList, SiteHeader, PhotoHero, MediaCard, Closing; `site.css` |
| M7 | README, changeset (minor → 0.1.0), packed-tarball install test, portfolio migration as a trial (branch deleted by the owner's choice, ADR-008) |

Totals: 22 client modules, 35 server-safe; 85 tests; 39 stories; tarball 103 kB, 181 files.

## Deviations from the plan
1. **Toast** is our own queue and region (ADR-007): React Aria 1.23 still exports it as `UNSTABLE_`.
2. **site.css class names**: `.group` → `.section-group`, `.fill` → `.section-fill`. `.group`
   clashed with Tailwind's `group` marker.
3. **RouterProvider** lives in its own `"use client"` module (`lib/router.ts`): React Aria imports
   `client-only`, so re-exporting it from a server-safe barrel module would break Server Components.
   check-dist now fails any module that imports React Aria without the directive.
4. **`.section-fill` below 1280px** keeps its content height (`flex: 1 0 auto`) wherever sections grow
   with content; otherwise stacked cards overran the next section on phones.
5. **Source maps** carry their sources (`inlineSources`); no declaration maps, since `src` is not
   shipped.
6. **Portfolio migration was a trial, then dropped** (ADR-008: the homepage stays standalone; its
   branch, last commit f8645c2, is deleted). It was partial by design: Tokens, base, site geometry, Wrap, Grid/Col,
   typography, Section/Group, SectionHead and RuledList come from the package. Buttons, links, arrow,
   mark, photo, icon tiles, header, hero, media cards and footer stay local: the tasteskill runtime
   and gate read kit classes on their inner elements (`btn`, `m-link`, `m-arrow`, `hero__bg`,
   `nav__link`, `m-zoom`, `ic-tile`), which the package's components do not expose.
7. **Dark `line-strong`** is 40% ink (3.6:1 on the ground). The portfolio's was 32% (2.7:1); its
   secondary button border and resting link hairlines are slightly brighter now.
8. **ESLint 10 without jsx-a11y** (it does not support ESLint 10); axe in tests and the real-browser
   sweep cover what it caught.

## Tech debt
- The install test (`npm pack` → Next app) is manual; not in CI yet.
- No automated visual regression; screenshots were reviewed by eye at each milestone.
- Toast has no F6 landmark cycling (React Aria's would). Revisit when its toast is stable.
- SiteHeader's menu sheet is a disclosure, not a focus trap (Escape closes it and returns focus).
- `cn` (tailwind-merge) puts about 8 kB under the smallest server-safe import.
- The homepage keeps its own copies of about ten primitives (ADR-008); they can drift from the package.
