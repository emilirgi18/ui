# QA decisions

Quality gates for every change: `npm run check` locally, `check:full` in CI (adds the Storybook
build and the real-browser axe sweep, light and dark). A release runs `check` before it publishes.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | v1 verified 2026-12-12 |
| wave-1 | [wave-1.md](wave-1.md) | Verified 2026-12-12 |
| wave-2 | [wave-2.md](wave-2.md) | Verified 2026-12-12 |
| wave-3 | [wave-3.md](wave-3.md) | Verified 2026-12-13 |
| wave-4 | [wave-4.md](wave-4.md) | Verified 2026-12-14 |
| wave-5 | [wave-5.md](wave-5.md) | Verified 2026-12-14 |
| wave-6 | [wave-6.md](wave-6.md) | Verified 2026-12-14 |
| release-0-4-0 | [release-0-4-0.md](release-0-4-0.md) | Release QA 2026-12-15: pass after fixes (1 release-blocking bug fixed) |

## Browser guards in the story sweep
Besides axe, `scripts/a11y-stories.mjs` fails a story when a hidden element still paints
(`hidden-drawn`) or when the page scrolls sideways at 320px (`sideways-320`). Both were added by
the release QA on 2026-12-15.
