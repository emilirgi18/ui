# Architect: wave-6

**Date:** 2026-12-14 · **ADR:** ADR-016 · **Spec:** `specs/2026-12-14-wave-6-design.md`

## Components and boundaries
- **All in `site`** (`@emilirgi/ui/site`): ten new parts, no new edge, no React Aria import. Nothing
  imports `site`.
- **Server-safe:** `PostList`, `ArticleHeader`, `Prose`, `CookieBar`, `ProjectGrid`, `TagFilter`,
  `CaseHeader`, `EventList`, `OpenRoles`. **Client:** `OnThisPage` (marking only).
- **Shared inside `site`:** a date helper (the two rules of ADR-016 §4) used by `PostList`,
  `ArticleHeader` and `EventList`; the cover pattern (a photo starting on the first screen, cut by
  its bottom edge) shared by `ArticleHeader` and `CaseHeader` with `CentredHero`'s approach; a
  stretched-link card used by `PostList` and `ProjectGrid`.
- **CSS:** site.css gets `Prose`'s `:where()` rules, the cookie bar's sticky place, scroll room and
  `ActionBar` rule, and `OnThisPage`'s fold and sticky column. motion.css: nothing new. No new
  tokens.

## Geometry (site.css's one-screen system)
- **`ArticleHeader`, `CaseHeader`:** `section.hero` (`data-hero="article"` and `"case"`), one `h1`,
  the cover at the wrap's width starting on the first screen. An article without a cover is as tall
  as its words (the one header that doesn't fill a screen).
- **`Prose` and `OnThisPage`:** outside the `Section` heights: long text runs its length. From
  1024px on the 12-column grid: text on columns 1–8 (at most 68 characters), the list on 10–12,
  sticky at `calc(var(--nav) + var(--announce, 0px) + 1.5rem)`.
- **`PostList`, `ProjectGrid`, `TagFilter`, `EventList`, `OpenRoles`:** blocks inside a Section, on
  the columns. `OpenRoles` from 1024px: team on 1–3, roles on 4–12.
- **`CookieBar`:** sticky at the bottom, last in the page, the wrap's edges inside it.

## Data flow
- **CookieBar:** the site passes `action`; a press posts `consent`; the site stores the choice and
  stops rendering the bar. No state in the package.
- **TagFilter:** the site passes `current`; each link is a page the site serves.
- **OnThisPage:** `items` from the site; local state only (the marked id).
- **Dates:** ISO strings in, text and `dateTime` out, on the server.

## Failure modes
| Failure | Effect | Handling |
|---|---|---|
| No script | Nothing marked in "On this page" | Links work; the list folds natively |
| `:has()` missing | No scroll room for the bar; `ActionBar` doesn't wait | Baseline since December 2023; the bar is still answerable |
| A heading id missing | That link goes nowhere and is never marked | The site's ids; a dev warning is not added (no console noise in production) |
| An invalid ISO date | Wrong or "Invalid Date" text | Typed as string; tested with the documented forms; README shows them |
| A CMS's unusual HTML | Unstyled or wide | Media and tables contained; anything else is the site's |
