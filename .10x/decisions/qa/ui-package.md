# QA: ui-package

**Date:** 2026-12-12 · **Report:** [../../reviews/2026-12-12-qa-report.md](../../reviews/2026-12-12-qa-report.md)

## Strategy (layers)
1. **Unit and interaction** (Vitest, jsdom, Testing Library, user-event): keyboard paths (Tab,
   arrows, Home/End, Escape, Enter), focus moves and returns, ARIA states, timers (toasts), sorting,
   form validation; axe on each rendered component.
2. **Tokens**: `ui-contrast` on the package's own tokens, every pair in light and dark; brand files
   tested in `test/contrast.test.mjs`; a test that `motion.css` moves nothing outside
   `prefers-reduced-motion: no-preference`.
3. **Package shape**: check-dist (`"use client"` exactly where needed, no React Aria import without it,
   no tests or stories shipped, every export path present), publint, attw, size budgets.
4. **Real browser**: every story through axe in Chromium, light and dark, after entrance animations end.
5. **By eye**: screenshots of each milestone's stories, side by side light and dark; the page story at
   390, 820 and 1440.
6. **As a consumer**: the packed tarball in a fresh Next 16.5 app (build, Server Component imports,
   dialog form, toast, types under NodeNext and bundler); the portfolio on the package with the
   tasteskill gate (a trial; its branch was deleted when the owner kept the homepage standalone,
   ADR-008).

## Coverage
85 tests in 13 files; 52 contrast pairs; 39 stories × 2 themes; one consumer app; one production site.

## Known gaps (accepted for 0.1.0)
- Chromium only: no Firefox or WebKit run.
- No manual screen-reader pass (VoiceOver, NVDA); React Aria's own testing covers the behaviour, and
  our tests check names, roles and live regions.
- No right-to-left check.
- Visual review is by eye, not automated diffing.
- The install test is manual.

## Release readiness
Ready for 0.1.0. Blocked only on the owner's npm setup (see devops).
