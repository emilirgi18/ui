# ADR-027: The docs site is its own app on the published package

**Status:** Accepted
**Date:** 2026-12-25
**Feature:** wave-15 (docs site)
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
The owner wants the package's own website: docs for every part with code, and example apps
(dashboard, shop, company site, accounts and booking), served on Vercel. It is also the test the 1.0
checklist asks for: a fresh Next.js app that works from the README alone, now on 0.5.0's ~340
exports. Three questions shape it: where the site lives, where its props tables come from, and how
"every single thing" stays documented as the package grows.

## Decision
- **Its own app in `~/Documents/ui-site`, with its own git,** installing `@emilirgi/ui` from npm
  (0.5.0) like any app. It never imports from the ui repo. Package fixes it finds are made in the ui
  repo and released as 0.5.x.
- **Code shown is code run.** Each example is one `.tsx` file: the page renders it, and a Server
  Component reads the same file at build time, colours it with Shiki and passes it to CodeBlock.
- **Props tables come from the published `.d.ts`,** read with the TypeScript compiler at build time,
  with the doc comments the package already writes.
- **A coverage test** lists every export of every entry from the installed package and fails when
  one has no page or no mention on its parent's page.
- **The site is built from the package's parts** (SiteHeader, DocsLayout, OnThisPage, SiteSearch,
  CodeBlock, ThemeSwitch, SiteFooter). Storybook stays the package's workbench.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A docs app inside the ui repo, linked as a workspace | One repo; changes show at once | Never installs the package as an app does, so it cannot be the install test; ties the site's deploys to the package's releases | The test is the point |
| Publish Storybook as the docs | Already built; 300 stories | Not a site built on the package; no guides, no example apps; its look is Storybook's | Not what the owner asked for |
| Hand-written props tables | No build step | Drift from the types with every change; 340 exports | Drift |
| react-docgen-typescript | Ready-made props extraction | A new dependency; reads source, not what is published | The compiler reads the published types directly |

## Consequences

### Positive
- Every gap a real app would meet shows up while writing the docs, before 1.0 fixes the API.
- The docs cannot drift from the types, and cannot miss an export.
- The site on Vercel is the first production project on the package (ADR-008's 1.0 condition).

### Negative
- A fix found in the site needs a package release before the site can use it.
- Two repositories to keep in step.

### Risks
- **Size of the work:** about 250 pages and four apps. Batches S0–S9, each committed.
- **Next.js 16 with React Aria and the package's client boundaries:** S0 builds and renders client
  and server parts before anything else.
- **Build time on Vercel** with Shiki on every page: code is coloured once per file at build time.

## Dependencies
- `@emilirgi/ui@0.5.0` on npm (published 2026-12-25).
- Constrains: the site's examples follow the recipes' content rules (invented data, `.example`
  contacts, no phones, no house numbers).
