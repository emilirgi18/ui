# @emilirgi/ui: design spec

**Date:** 2026-12-11 · **Status:** Approved by the owner (Emil Irgi) in brainstorming; awaiting spec review
**Origin:** the design system built for the portfolio home (`~/Documents/vercel-web-revamped`, its
`src/components` and `src/styles`), grown into a package for any web project.

## 1. Purpose

One component package for Emil's own sites and his client web apps at Komune Studio. It covers
what a project would otherwise get from MUI or antd: form inputs, dialogs and menus, navigation,
feedback, data display. It also covers the page sections of a marketing or portfolio site. The look
comes from Emil's tokens, and each project can set its own brand in light or dark.

## 2. Decisions from brainstorming

| Question | Answer |
|---|---|
| Build approach | Headless behaviour library + own tokens and Tailwind (the shadcn approach), not a themed MUI/antd and not from scratch |
| Projects served first | Both kinds of web project: web apps and dashboards, and marketing or portfolio sites |
| Colours | Any brand, light and dark: projects override a few CSS variables; every component works in both modes |
| Hosting | Public on npm as `@emilirgi/ui`, MIT licence |
| Headless base | React Aria Components (Adobe) |
| Repo | `~/Documents/ui`, a new git repository |

## 3. Scope

### v1 (this spec)
- **Tokens and base styles:**
  - Role colours: `bg`, `surface`, `surface-2`, `ink`, `muted`, `line`, `line-strong`, `action`,
    `action-ink`, `tile`, `tile-ink` (the light ground behind a logo), `danger`, `success`,
    `warning`, `info`, `focus`. All but `surface-2`, `focus` and the four status colours keep
    the portfolio's names, so it migrates without renaming.
  - A fluid type scale (`label` … `hero`), radius, spacing rhythm, shadows for overlays.
  - Light by default; `.dark` (or `[data-theme="dark"]`) switches the role colours.
- **Foundations:** the portfolio's primitives, freed from its content:
  - Section/Group, Wrap, Grid/Col, Stack.
  - Heading, Text, Label, VisuallyHidden.
  - Button, IconButton, ButtonLink, TextLink.
  - Photo, IconTile (logo file passed in), Mark, ArrowIcon.
- **Form inputs:** Field (label, help text, error), TextField/Input, TextArea, Select, Checkbox,
  CheckboxGroup, RadioGroup, Switch.
- **Dialogs and menus:** Dialog, Drawer, Popover, Tooltip, DropdownMenu.
- **Navigation:** Tabs, Breadcrumbs, Pagination.
- **Feedback:**
  - Alert, Spinner, Skeleton, ProgressBar.
  - Toast: on React Aria's toast queue if that API is marked stable when M4 starts; otherwise a
    small region of our own with the same props. The choice is recorded in an ADR at M4.
- **Data display:** Badge, Avatar, Card, Table (static, with optional sortable columns).
- **Site sections** (`@emilirgi/ui/site`): SiteHeader, PhotoHero, SectionHead, RuledList/RuledRow,
  MediaCard, TimelineList, Closing. Generic props only, nothing about the portfolio.
- **Docs:** Storybook with every component, its states, and light and dark side by side.
- **Release:** Changesets plus a GitHub Action publish to npm with provenance.
- **First user:** the portfolio site moves onto the package. Its tasteskill gate must still pass.

### v2 (later, not in this spec)
Combobox, DatePicker, a data table with sorting, filtering and pagination (TanStack Table on React
Aria's Table), a command palette, form-library integration (React Hook Form), more site sections
(pricing, FAQ, testimonials, gallery).

### Non-goals
- React Native components: tokens may be exported as JSON later, but the components are not.
- Charts, CSS-in-JS, JavaScript theme objects.
- Tailwind v3 and React 18 support.

## 4. Architecture

```
@emilirgi/ui
├─ styles.css        tokens (@theme), light/dark role colours, base, motion CSS
├─ index             app set: foundations, forms, overlays, navigation, feedback, data
└─ site              site set: page sections (depends on the app set, never the reverse)
```

- **Layers** (as in the portfolio, ADR-002 there): tokens → foundations → components → site
  sections. A layer only imports from the layers below it.
- **Behaviour:** `react-aria-components` gives focus, keyboard, ARIA, overlay positioning and
  dismissal. We never re-implement any of these.
- **Styling:**
  - Tailwind v4 utilities against the tokens. React Aria's states are styled through its
    `data-*` attributes (`data-hovered:`, `data-focus-visible:`, `data-pressed:`, `data-disabled:`).
  - Variants via `class-variance-authority`, merged with `cn()` (`clsx` + `tailwind-merge` taught
    the token names).
- **Motion:** the package's own CSS:
  - A button steps on hover and presses on click, a linked card lifts 2px, a photo zooms 1.03 in
    its frame, an underline draws, an overlay fades and scales in.
  - All of it rests under `prefers-reduced-motion`.
  - The tasteskill kit runtime (motion.js, moments, diagrams) carries no licence, so it is **not**
    bundled. A site may still load it itself.
- **Client components:** interactive entry files keep `"use client"` in the build output, so they
  work in Next.js Server Components trees.
- **Output:** compiled ESM plus `.d.ts`, tree-shakeable (`sideEffects: ["*.css"]`). The exact build
  tool (tsup or tsdown) is set by an ADR in Design.
- **Peer dependencies:** `react` and `react-dom` ^19, `tailwindcss` ^4. `react-aria-components`,
  `clsx`, `tailwind-merge` and `class-variance-authority` are ordinary dependencies.

### Using it in a project
```css
@import "tailwindcss";
@import "@emilirgi/ui/styles.css";
@source "../node_modules/@emilirgi/ui/dist";   /* Tailwind does not scan node_modules by itself */

:root { --color-action: #0ea5e9; --color-action-ink: #082f49; }   /* the brand, light */
.dark { --color-action: #38bdf8; }                                  /* and dark */
```
```tsx
import { Button, Dialog, TextField } from '@emilirgi/ui'
import { PhotoHero } from '@emilirgi/ui/site'
```

### Theming rules
- Components only use role colours, never a palette colour (`bg-surface`, not `bg-slate-800`).
- A brand overrides the `action` pair. It may also override the grounds, lines and tile; the
  status colours (`danger`, `success`, `warning`, `info`) stay the package's.
- `npx ui-contrast theme.css` checks the brand in both modes: `ink` on every ground 7:1, `muted`,
  `action` and status text 4.5:1, control borders and the focus ring 3:1. It is shipped as the
  package's bin, and the same check runs on the default tokens in CI.

## 5. Component conventions
- Every component takes `className` (merged last) and a `ref` (React 19 ref-as-prop), and spreads
  the rest of its props onto its root.
- Names and props follow React Aria where a component wraps one (`isDisabled`, `onPress`,
  `selectedKey`), so its docs apply.
- Variants are few and named for intent: `variant: primary | secondary | ghost | danger`, and
  `size: sm | md | lg`.
- No component holds copy of its own. Labels come in as props, and screen-reader text has defaults
  that can be overridden.
- Every control is 44px tall at least on touch screens.

## 6. Quality gates (every pull request)
- `tsc --noEmit`, ESLint, Prettier.
- Vitest + Testing Library:
  - Keyboard and pointer behaviour for every interactive component.
  - `axe` with no violations, in light and dark.
- Storybook builds. Its a11y addon is clean on every story.
- Bundle size per entry, recorded with size-limit. Growth is shown on the pull request.

## 7. Milestones (detail in the Planning phase)
| | Milestone | Done when |
|---|---|---|
| M0 | Repo, toolchain, tokens, Storybook shell, CI | `npm run check` green; Storybook shows tokens in light and dark |
| M1 | Foundations ported from the portfolio | Stories and tests for each; no import of portfolio content |
| M2 | Form inputs | Field, inputs, Select, choices, Switch: keyboard and axe tests |
| M3 | Dialogs and menus | Dialog, Drawer, Popover, Tooltip, DropdownMenu: focus and dismissal tests |
| M4 | Navigation and feedback | Tabs, Breadcrumbs, Pagination, Alert, Toast, Spinner, Skeleton, ProgressBar |
| M5 | Data display | Badge, Avatar, Card, Table |
| M6 | Site sections | The seven sections, generic, with stories |
| M7 | Release and first user | Changesets pipeline ready, `npm pack` installs in a fresh Next 16 app, portfolio migrated and its gate passes |

## 8. Success criteria
- A fresh Next.js 16 + Tailwind v4 app installs the package and renders a themed form and dialog
  in under ten minutes, following the README alone.
- Every component passes its keyboard tests and axe in light and dark.
- A brand change is a handful of CSS variables, and `ui-contrast` passes it or names what fails.
- The portfolio runs on the package with no visible change, and its tasteskill gate passes.

## 9. Risks
| Risk | Mitigation |
|---|---|
| `"use client"` lost in bundling | Build ADR picks a tool that keeps directives; a test imports each entry in a Server Component |
| Tailwind misses package classes | `@source` line in the README and in the install test (M7) |
| React Aria bundle weight | Per-component imports; size-limit on every PR |
| Toast API still unstable in React Aria | A small toast region of our own, same props |
| Light and dark contrast drift | Contrast tests on the token pairs in CI, `ui-contrast` for brands |
| npm scope `@emilirgi` not yet owned | Owner creates the npm account or org and adds the publish token; until then, `npm pack` tests |

## 10. Owner actions
- Create the npm account or organisation `emilirgi`, and add an `NPM_TOKEN` (automation) secret to
  the GitHub repo.
- Create the GitHub repo `emilirgi18/ui`, and push when asked (nothing is pushed without a go-ahead).
