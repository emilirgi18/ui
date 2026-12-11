# QA decisions

Quality gates for every change: `npm run check` locally, `check:full` in CI (adds the Storybook
build and the real-browser axe sweep, light and dark). A release runs `check` before it publishes.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | v1 verified 2026-12-12 |
