# ADR-005: Storybook for docs; Vitest, Testing Library and axe for tests

**Status:** Accepted
**Date:** 2026-12-11
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
A public component package needs browsable docs with every state, and tests proving keyboard and
screen-reader behaviour in light and dark. jsdom has no layout, so it cannot judge colour contrast.

## Decision
- **Storybook 11** (`@storybook/react-vite`, Tailwind through `@tailwindcss/vite`), a theme toolbar
  (light, dark, both side by side) and the a11y addon. Docs pages: Install, Theming, Motion, and
  one page per component group. Built to `storybook-static/` and deployed by the owner to Vercel.
- **Vitest 5 + jsdom + Testing Library + user-event** for behaviour: each interactive component has
  tests for pointer and keyboard use, focus return, and its ARIA roles and names.
- **axe-core** in every component test through a small helper (`expectNoAxeViolations`), with the
  `color-contrast` rule off in jsdom.
- **Contrast** is checked twice: on tokens (ADR-003's `contrast.mjs` over `tokens.css`, light and
  dark, in Vitest), and in a real browser: `scripts/a11y-stories.mjs` serves the built Storybook,
  opens every story in light and in dark in headless Chromium (`playwright-core`, the system's or
  CI's Chromium), and runs the full axe rule set, contrast included. Any violation fails CI.
- A dist test (ADR-002) checks `"use client"` placement after build.
- Coverage is reported, not gated; the keyboard tests are the gate.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Vitest browser mode for all tests | Real layout everywhere | Slower, needs browsers for every run | jsdom for behaviour, one real-browser sweep for contrast is enough |
| Storybook test-runner / addon-vitest | Integrated | Extra Playwright install and config surface | Our sweep script is ~80 lines and uses the same Chromium |
| Ladle / Docusaurus | Lighter | Fewer addons (a11y, controls) | Storybook is the norm for public UI kits |

## Consequences
### Positive
- Behaviour, structure and colour are each tested where they can be tested reliably.
### Negative
- Two test layers to keep green.
### Risks
- A story that needs interaction to show a state (an open menu) is checked closed by the sweep.
  Mitigation: stories for open states use `defaultOpen`.

## Dependencies
- ADR-003 (tokens to check), ADR-006 (CI runs all of this).
