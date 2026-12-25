# Architect: wave-13

**Date:** 2026-12-25 · **ADR:** ADR-024

## Components
- `recipes/company.ts`: Fernlow's facts (offices by district, `.example` emails, plans, people,
  dates) and the sample proof (quotes, figures, press, customer studios) under a "replace before
  you ship" comment. Plain data, no React.
- `recipes/shell.tsx`: `SitePage` (SiteHeader, an optional Breadcrumbs trail, `main`, SiteFooter)
  and the site's navigation. Server-safe; the header and breadcrumbs are the package's client parts
  given data only.
- `recipes/<page>.tsx`: one exported page component per recipe, data as props with the company's
  as defaults. `recipes/<page>-client.tsx` beside it only where state or a function prop needs it.
- `recipes/<page>.stories.tsx`: "Recipes/<Page>", fullscreen.
- `recipes/recipes.test.tsx`: server render of every page and the alias check.

## Boundaries
- Recipes import only `@emilirgi/ui`, `@emilirgi/ui/site`, React and each other's shared two files.
  Never `src/...` paths, never `dist`.
- No recipe sends, stores or fetches anything: forms post to an `action` the app gives.

## Data flow
Props in, HTML out. The search, integrations and author pages take their lists as props (the app
queries); a filter or a page number is a link (`?kind=`, `?page=`), so the server answers it. The
pricing calculator holds its inputs in client state and shows the total; the server renders the
default total.

## Failure modes
- A part changes its props: typecheck fails on the recipe, before a release.
- A form without a script: the job application posts multipart itself; the coming-soon sign-up uses
  SignupForm, which posts already. The calculator needs the script (Slider posts no value); its
  plans table beside it reads without one.
