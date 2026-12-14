# Staff Engineer: wave-6

**Date:** 2026-12-14

## Patterns (as before)
- One component per file in `src/site`. Tests per group: `site-blog.test.tsx` (PostList,
  ArticleHeader, Prose), `site-legal.test.tsx` (OnThisPage, CookieBar), `site-work.test.tsx`
  (ProjectGrid, TagFilter, CaseHeader), `site-events.test.tsx` (EventList, OpenRoles). Stories:
  `Blog.stories.tsx` ("Site/Blog and articles"), `Legal.stories.tsx` ("Site/Legal and help"),
  `Work.stories.tsx` ("Site/Portfolio and cases"), `Events.stories.tsx` ("Site/Events and jobs");
  every variant in both themes.
- `data-slot` names: `post-list` (with `data-layout`), `post`, `article-header` (on the hero, with
  `data-hero="article"`), `prose`, `on-this-page`, `cookie-bar`, `project-grid`, `project`,
  `tag-filter`, `case-header` (`data-hero="case"`), `case-facts`, `event-list`, `event`,
  `event-date`, `open-roles`, `team`, `role`.
- Every default string a prop with an English default; strings into `OnThisPage` are plain strings.
- Defaults are today's looks; every existing story keeps its geometry (QA checks against `main` at
  `6117220`).
- Story data: invented names, towns only, `.example` addresses, no phone numbers, images from the
  existing story assets (the drawn scenes).

## Cross-cutting
- **Contrast:** no new tokens; the current tag, the date tile and the marked section use existing
  pairs (brand ink on surface, action on action-ink).
- **Focus rings:** `focusRing` on every new link and button; stretched links draw the ring round
  the whole card (the ring on the `::after` box, or the card's `:has(:focus-visible)`).
- **Tap size:** tags, roles, "On this page" links and the bar's buttons 44px tall on touch.
- **Server render:** every new part in `server-render.test.tsx` with `javascript:` fed to each URL
  prop; no new inline styles.
- **Links:** `TextLink`, `ButtonLink` or a plain `<a>` (React guards `href`).
- **Forms:** CookieBar's native buttons with `buttonProps`; no field, no pending state.
- **Dates:** one helper, tested in Pacific/Auckland and America/Los_Angeles.
