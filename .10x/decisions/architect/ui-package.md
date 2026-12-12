# Architect: ui-package

**Date:** 2026-12-11 · **ADRs:** 001–006 · **Spec:** `.10x/specs/2026-12-11-ui-package-design.md`

## Components and boundaries
```
src/
├─ styles/          tokens.css · base.css · motion.css · site.css · styles.css (imports the first three)
├─ lib/             cn.ts (clsx + tailwind-merge taught our tokens) · compose.ts (RAC render-prop classes)
├─ foundations/     layout (Wrap, Grid, Col, Stack) · type (Heading, Text, Label, VisuallyHidden)
│                   · Button, IconButton, ButtonLink, ButtonRow · TextLink · ArrowIcon · Photo · IconTile · Mark
├─ forms/           Field parts · TextField · TextArea · Select · Checkbox(+Group) · RadioGroup · Switch
├─ overlays/        Dialog · Drawer · Popover · Tooltip · DropdownMenu
├─ navigation/      Tabs · Breadcrumbs · Pagination
├─ feedback/        Alert · Toast · Spinner · Skeleton · ProgressBar
├─ data/            Badge · Avatar · Card · Table
├─ site/            Section, Group · SiteHeader · PhotoHero · SectionHead · RuledList · MediaCard
│                   · TimelineList · Closing · index.ts (the `site` entry)
└─ index.ts         the app entry
scripts/            copy-css.mjs · contrast.mjs (bin ui-contrast) · check-dist.mjs · a11y-stories.mjs
```
- `site/` may import from every app folder; no app folder imports from `site/`.
- `forms`, `overlays`, `navigation`, `feedback`, `data` import from `foundations` and `lib` only,
  never from each other, except overlays used inside them (Select uses Popover; DropdownMenu uses
  Popover). That edge is allowed: `forms|navigation → overlays/Popover`. Wave 1 adds
  `navigation → overlays/Drawer` for AppShell (ADR-009).
- No component imports content or copy. Every visible string is a prop; screen-reader-only
  strings have English defaults that a prop overrides (`closeLabel = 'Close'`).

## Data flow
- Controlled or uncontrolled exactly as RAC allows (`value`/`defaultValue`, `isOpen`/`defaultOpen`).
- Toasts: one queue object exported by the package; `<ToastRegion>` renders it; `toast.add()` from
  anywhere. (Final shape fixed by ADR-007 at M4.)
- Theme: a class on `<html>`; no React context. A consumer's theme switcher is their code.

## Failure modes
| Failure | Effect | Guard |
|---|---|---|
| `@source` line missing in consumer CSS | Components unstyled | README step, install test, Storybook Install page |
| `styles.css` imported before `tailwindcss` | `@theme` ignored | README order; install test |
| `"use client"` missing on an interactive module | Next.js build error in a Server Component | `check-dist.mjs` after every build |
| RAC minor upgrade changes attributes | Styles stop matching states | Minor pinned; tests assert key attributes |
| Brand fails contrast | Unreadable text | `ui-contrast` bin and docs |
| Reduced motion ignored | Motion sickness | One `motion.css` with the media query; a test parses it |

## Trade-offs taken
- Simplicity over flexibility: few variants, named for intent; consumers extend with `className`.
- Per-file ESM over bundles (ADR-002): more files, exact directives.
- Light-by-default over the portfolio's dark (owner's answer); the portfolio opts into `.dark`.
