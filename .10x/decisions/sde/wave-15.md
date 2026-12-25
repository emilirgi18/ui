# SDE: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027 ·
**Site:** `~/Documents/ui-site`, branch `build` · **State:** S0 in progress

## Built so far

| Step | Site commit | What |
|---|---|---|
| Base app | `6b23060` | A fresh Next.js 16.5.3 app with Tailwind 4.3 (PostCSS plugin), React 19.1, TypeScript 5.9, as `create-next-app` makes it, written by hand (no `npx` of an uninstalled package); builds |
| Install test | `219fa81` | `npm install @emilirgi/ui` (0.5.0), the README's two stylesheet lines, its dialog example: 44 seconds of commands to a built, themed page with a working dialog |

## The install test (the 1.0 checklist's "quick to adopt")

- **Path:** three steps from the README, nothing missing for a render: the install, `@import` and
  `@source` in `globals.css`, the example page. `next build` clean (TypeScript included).
- **Result:** the orange action, 44px controls, the dialog opens with focus inside, a required field
  refuses an empty send.
- **Timing caveat:** npm served 0.4.0 for a few minutes after the release (its cache and the
  registry's download route lagged); a new user would not meet that.

## Findings for the package

| # | Part | What the site met | Fix | State |
|---|---|---|---|---|
| 1 | README install example | `onSubmit={close}` lets the browser submit the form: the page reloads to `/?` and focus is lost; the dialog only seems to close | `preventDefault()` then `close()` | Fixed on the ui repo's `fix-readme-install-example` (`2f3fa67`, patch), not pushed |
| 2 | README install example | The form has no spacing: Send touches the field (0px) | `Stack as="form" gap={4}` (the package's own layout part) | Same commit |

Not the package's: the base app had no `favicon.ico` (a 404 in the console); the site's frame adds
an icon.
