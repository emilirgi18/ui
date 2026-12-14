# Staff Engineer: wave-4

**Date:** 2026-12-14

## Patterns (as before)
- One component per file in `src/site`. Tests per group: `site-heroes.test.tsx`,
  `site-header-variants.test.tsx`, `site-sections.test.tsx` (features and quotes),
  `site-closing.test.tsx`. Stories: `Heroes.stories.tsx`, header additions in
  `SiteVariants.stories.tsx`, `Sections.stories.tsx`, `Closings.stories.tsx`; every variant in both
  themes.
- `data-slot` names: `hero` with `data-hero` (`photo`, `split`, `centred`), `hero-text`,
  `hero-visual`, `signup-form`, `video-frame`, `video-play`, `announcement-bar`, `nav-menu-card`,
  `feature-rows`, `feature-row`, `figure-band`, `quote-row`, `action-band`.
- Look attributes: `data-calm` (PhotoHero, now with `centre`), `data-over` (SiteHeader),
  `data-layout` (FeatureGrid), `data-align` (SectionHead), `data-variant` (Steps, Quote,
  SiteFooter), `data-ground` (Closing, ActionBand, AnnouncementBar `tone`).
- Every default string a prop with an English default.
- Defaults are today's looks; every existing story keeps its geometry (QA checks against 0.3.0).
- Story data: invented names, towns only, `.example` addresses, images from the existing story
  assets.

## Cross-cutting
- **Contrast:** `over-ink` on `over-fade` over white; the brand scope reuses the main button's pair
  (its label names both uses). README: a brand must pass `ui-contrast`, and its band uses the same
  pair.
- **Focus rings:** `focusRing` on every new control; on the brand ground and the see-through header
  the ring is the scope's ink.
- **Motion:** VideoFrame's loop rests under reduced motion and `data-motion="off"`; the header's
  switch is a point (1px range) under both.
- **Server render:** every new part in `server-render.test.tsx`; no new inline styles.
- **Links:** React Aria `Link` or `TextLink`; `safeHref` where React does not guard (a `cite`, a
  `data-href`).
- **Media:** `VideoFrame` `preload="none"`; `Photo` for every photograph (sizes, lazy except the
  hero's).
