# Staff Engineer: wave-3

**Date:** 2026-12-13

## Patterns (as before)
- One component per file. Tests per group: `data/cards.test.tsx`, `navigation/side-nav-strip.test.tsx`,
  `navigation/page-header.test.tsx`, `forms/settings.test.tsx`, `looks.test.tsx` per folder where
  a look changes behaviour (Tabs, Table, EmptyState). Stories in one wave 3 file per group, every
  variant side by side, light and dark.
- `data-slot` names: `card-header`, `card-footer`, `stat-card`, `profile-card`, `settings-card`,
  `list-card`, `list-card-row`, `side-nav-header`, `side-nav-footer`, `side-nav-toggle`,
  `page-header`, `page-header-tabs`, `page-header-tab`, `settings-section`, `save-bar`.
- Look attributes on roots: `data-variant` (Card, LinkCard, TabList), `data-density` (Table),
  `data-size` (EmptyState), `data-layout` (ProfileCard), `data-tone` (SettingsCard).
- Every default string a prop with an English default; SaveBar and AppShell's toggle take a
  `labels` object.
- Defaults are today's looks; every existing story keeps its geometry (QA checks against `main`).

## Cross-cutting
- **Focus rings:** `focusRing` (with `outline-solid`) on every new control; the wave 2 ring sweep
  runs on the new stories.
- **Contrast:** new pairs (SettingsCard's danger line 3:1 on `surface` and `bg`) go into
  `bin/contrast-core.mjs` PAIRS.
- **Motion:** column width, SaveBar's slide, card looks' hover in motion.css only; all rest under
  reduced motion and `data-motion="off"`.
- **Server render:** every new part in `server-render.test.tsx`; the inline-style list must not
  grow.
- **Links:** row links via React Aria `Link` (React guards `href`); no new `data-href` user.
