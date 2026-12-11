# Product Manager: ui-package

**Date:** 2026-12-11 · **Spec:** `.10x/specs/2026-12-11-ui-package-design.md`

## Users
1. **Emil on his own sites** (portfolio, side projects): wants the site sections and the look.
2. **Emil on a client web app or dashboard:** wants forms, dialogs, menus, tables and feedback
   that work by keyboard and screen reader, in the client's brand, light and dark.
3. **Another developer from npm:** reads the README and Storybook, installs, sets a brand.

## User stories (v1)
- As a developer starting a Next.js app, I install the package, add three CSS lines and render a
  themed button, form and dialog without reading the source.
- As a developer on a client project, I set the client's brand colour in a few CSS variables and
  run one command that tells me if it is readable in light and dark.
- As a keyboard or screen-reader user of an app built on it, every control, menu and dialog works
  the way the WAI-ARIA patterns say it should.
- As Emil, I build a portfolio-style page from the site sections with my own content as props.
- As a maintainer, I publish a version with a changelog by merging one pull request.

## Scope
- **In v1:** the spec's section 3 list, exactly.
- **Out of v1, planned for v2:** Combobox, DatePicker, data table (sort, filter, paginate),
  command palette, React Hook Form integration, more site sections.
- **Never:** React Native, charts, CSS-in-JS themes, Tailwind v3 or React 18 support.

## Success criteria (measurable)
| Criterion | Measure |
|---|---|
| Quick to adopt | A fresh Next 16 + Tailwind 4 app shows a themed form and dialog from the README alone in under 10 minutes (M7 install test). |
| Accessible | 0 axe violations in every component test, light and dark; keyboard test per interactive component. |
| Brandable | A brand is ≤ 6 CSS variables; `ui-contrast` passes or names the failing pair. |
| Light | The app entry with a Button, TextField and Dialog imported stays under a size-limit budget set at M0 and reported on every PR. |
| Real use | A real site builds on the package and keeps its quality gate. Met 2026-12-12 by the portfolio trial (gate PASS, same JS and geometry); the homepage itself stays standalone (ADR-008). |

## Release
- v0.x while M0–M7 are built (breaking changes allowed in minors); 1.0.0 once the first project in
  production runs on it and the owner has published under the `emilirgi` npm scope (ADR-008).
