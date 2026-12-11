# ADR-003: Theming with role tokens, light by default, `.dark`, brand by CSS variables

**Status:** Accepted
**Date:** 2026-12-11
**Feature:** ui-package
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The package must look right for any brand, in light and dark, with no JavaScript theme object.
The portfolio already names its colours by role (`bg`, `surface`, `ink`, `muted`, `line`,
`action`), as Tailwind v4 theme variables, so utilities read `var(--color-…)` at run time.

## Decision
- `tokens.css` declares Tailwind `@theme` variables (not `inline`), so every utility resolves
  through a CSS variable and can be re-pointed at run time:
  - role colours: `bg`, `surface`, `surface-2`, `ink`, `muted`, `line`, `line-strong`, `action`,
    `action-ink`, `tile`, `tile-ink`, `focus`, `danger`, `success`, `warning`, `info` and their
    `-ink` partners where a filled badge needs one;
  - the raw `slate` and `orange` scales stay available but components never use them;
  - type scale `label` · `small` · `body` · `lead` · `h3` · `h2` · `h1` · `hero` · `mega`, radius,
    shadows for overlays, easing and durations.
- **Light is the `@theme` default.** `.dark, [data-theme="dark"]` re-points the role variables
  (in `@layer theme`) to the portfolio's dark palette. `@custom-variant dark` follows the same
  selector so `dark:` utilities match.
- **A brand** is the consumer's own unlayered `:root { --color-action: …; --color-action-ink: … }`
  and `.dark { … }`. Unlayered rules beat our layered ones, so no `!important` and no build step.
  Status colours are not part of a brand.
- **Contrast** is a test, not a hope: `scripts/contrast.mjs` (bin `ui-contrast`) parses a CSS file,
  resolves the role variables for light and dark, and checks `ink` on every ground 7:1; `muted`,
  `action`, status text and `action-ink` on `action` 4.5:1; `line-strong` and `focus` on grounds
  3:1. The same check runs on our default tokens in CI.
- No font is shipped. `--font-sans` defaults to the system stack; a project sets its own.
- Page rhythm variables (`--gut`, `--padt`, `--nav`…) live in `site.css`, not in the tokens.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| `@theme inline` with literal values | Smaller CSS | Cannot switch at run time; a brand needs a rebuild | Breaks run-time dark mode and brands |
| Tailwind `dark:` variants in every component | Explicit | Doubles every colour class; a brand must restyle both | Roles keep components single-valued |
| JS theme provider (context) | Type-checked theme | Runtime cost, client-only, SSR flash | Spec forbids JS themes |
| Dark by default (the portfolio's look) | Matches the portfolio | Most client apps start light | Owner chose light by default |

## Consequences
### Positive
- Every component is written once; dark mode and brands are data.
- The portfolio migrates by setting `class="dark"` and its brand variables.
### Negative
- A consumer who overrides only light `--color-action` gets it in dark too (unlayered beats
  layered). Documented: set both, and `ui-contrast` flags a pair that fails.
### Risks
- Opacity modifiers on variables (`bg-danger/10`) rely on `color-mix()`; supported by all
  evergreen browsers since 2023.

## Dependencies
- ADR-002 publishes `tokens.css`; ADR-005 tests contrast.
