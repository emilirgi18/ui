# Wave 15: the package's own website, with /docs and /examples

**Date:** 2026-12-25 · **State:** approved (the owner: "Ok then push to 0.5 first, we built everything
from it") · **Folder:** `~/Documents/ui-site` (a new project, its own git) · **ADR:** ADR-027

The owner: "To test, I want to build its own website including /docs and /examples for
documentation of every single things including codes etc and also example pages like dashboard,
shop, etc. This test, if works, then will be on a new git and be served on vercel." Examples chosen:
dashboard, shop, company site, accounts and booking. Download from npm approved.

## Why: it is the test

- **The install test, on everything.** The 1.0 checklist asks that a fresh Next 16 + Tailwind 4 app
  works from the README alone. That ran once, on 0.1.0's handful of parts (M7). 0.5.0 has about 340
  exports (192 in the main entry, 100 in `/site`, 37 in `/charts`, 13 in the React Hook Form
  adapter) that no app outside this repository has installed.
- **Real use.** Wave 13's recipes found nine gaps in the package just by writing pages. A docs page
  and a live example for every part will find the rest, before 1.0 makes the API a promise.
- **The first production project.** ADR-008: 1.0.0 follows the first project in production on the
  package. The site on Vercel is that project.

## Where it lives

- `~/Documents/ui-site`, a new folder outside the ui repo, so it installs the package as any app
  would. Its own local git from the first commit; nothing goes to GitHub until it works.
- **Package:** `@emilirgi/ui@0.5.0` from npm, from the first install. The owner published 0.5.0 first
  so the site is built from it (Version PR #9 merged 2026-12-25), and the same install runs on
  Vercel.
- **Package fixes the site finds** are made in the ui repo, on their own branch with changesets, and
  ship as 0.5.x; the site then moves to that version. The site never patches the package.

## Stack

Next.js 16 (App Router, Server Components by default), React 19, Tailwind 4, TypeScript strict, MDX
for prose pages, Shiki at build time for code colours. Every visible part is the package's own:
SiteHeader, DocsLayout, OnThisPage, SiteSearch, CodeBlock, ThemeSwitch, SiteFooter. No other UI
library. The package has no icon set; where the site needs an icon, it is an inline SVG, and each
one is listed as a finding. Site CSS is layout glue only.

## Pages

### `/`: the project's main page
The owner: "we need main page for this project on its website". Built from the package's own site
parts (it is also their showcase), with facts only from the package: no invented quotes, users or
figures.
- **First screen:** the name and one line on what the package is (React components for apps and
  sites, on React Aria and Tailwind 4), the install command with a copy button, Read the docs and
  See the examples, and beside them a live moment composed from the package's parts.
- **What is in it:** the four entries (the app parts, `/site`, `/charts`, the React Hook Form
  adapter) with their real counts, each linking to its docs.
- **Try it on the page:** a few live parts to use (a date picker, a data table, a chart).
- **How it is built:** keyboard and screen reader tested (axe on every part, light and dark); forms
  that post without a script; 44px to a finger; light, dark and system; a brand in a few CSS
  variables; size budgets on every entry. Each links to its guide.
- **The example apps:** four cards into `/examples`.
- **Start in three steps:** install, the stylesheet lines, a first component, with code.
- The footer: docs, examples, changelog, GitHub, npm, the licence.

### `/docs`
- **Getting started and guides**, written from the README: install, styles and Tailwind's `@source`,
  Server Components and what runs in the browser, dark mode, your brand, touch screens, your router,
  forms and server actions, content security policy, links from data, motion.
- **One page per part**, grouped by entry and kind (forms, navigation, overlays, feedback, data,
  dates, accounts, site sections, charts, the adapter). Sub-parts share their parent's page
  (`Select`, `SelectItem`, `SelectSection`). Each page has:
  - what the part is for, in a paragraph;
  - live examples, each with its code and a copy button;
  - its states (disabled, invalid, loading, empty, dark);
  - a props table: name, type, default, description;
  - where it runs (server-safe or browser), keyboard and screen reader behaviour, and notes.
- **Search** over every page and heading (SiteSearch, an index built at build time).
- **Changelog** from the installed package's `CHANGELOG.md` (Changelog).

### `/examples`
Four apps, each live under `/examples/<app>/…`, each with a Code view of every one of its files.

| App | What it shows |
|---|---|
| Dashboard | AppShell with the side menu, a DataTable, charts, the details panel, a settings page |
| Shop | Product grid, product page with options and photos, cart and order summary (no payment: the package takes none) |
| Company site | The 17 Fernlow recipe pages, copied from the ui repo as they are, which also tests their "copy into your app" promise |
| Accounts and booking | Sign-in, sign-up, onboarding, billing, team; a booking calendar and an events page |

Forms post to server actions that answer and store nothing. Example data is invented under the same
rules as the recipes: no real people, `.example` contacts, no phone numbers, no house numbers.

## The docs engine

- **Code shown is code run.** Each example is a `.tsx` file. The page imports it to render it, and a
  Server Component reads the same file at build time, colours it with Shiki (light and dark) and
  passes the HTML to CodeBlock.
- **Props from the published types.** A build step reads the installed package's `.d.ts` files with
  the TypeScript compiler and writes each part's props, types and doc comments. The tables document
  exactly what is published and cannot drift from it.
- **Every export documented, by test.** A test lists every export of every entry from the installed
  package and fails if one has no page (or no mention on its parent's page). That is how "every
  single thing" stays true when the package grows.

## Look

The package's own theme, light, dark (wave 14's `#202023`) and system, with the orange action. The
docs read like the package's site parts: one column of prose, the trail and OnThisPage beside it.

## Checks before it counts as working

- `next build` with no errors or warnings; TypeScript and lint clean; the coverage test green.
- axe on every page in light and dark; no broken internal link; no sideways scroll at 320px and at
  200% text; nothing under 44px on touch; the docs readable and the example forms posting with
  scripts off.
- Screenshots of each example and a sample of docs pages, light and dark.
- The install itself: the time it took from an empty folder to a themed form and dialog, and every
  step the README did not say, as findings.
- Not available here: Safari, real phones, a screen reader by ear.

## Batches

| Batch | What |
|---|---|
| S0 Install and frame | An empty folder to a themed page from the README alone, timed; header, footer, home, docs layout, theme switch |
| S1 Docs engine | Example renderer, props tables, coverage test, search index |
| S2 Main page and guides | The main page; getting started and the guides |
| S3 App parts A | Foundations, forms, dates |
| S4 App parts B | Navigation, overlays, feedback, data, accounts |
| S5 Site parts | Every `/site` part |
| S6 Charts and the adapter | `/charts` and React Hook Form |
| S7 Examples | Company site, dashboard, shop, accounts and booking |
| S8 Verification | The checks above; findings filed for the package |
| S9 Delivery | On the owner's word: the GitHub repo, the npm version in place of the pack, Vercel |

Each batch is committed in `ui-site`. Package fixes are committed in the ui repo on their own
branch.

## Delivery (owner's word at each step)

1. Done: the owner published 0.5.0 before the site was started.
2. A new GitHub repository for the site (the `gh` CLI here is signed in as the owner) and the first
   push.
3. The owner imports the repository on vercel.com: the Vercel sign-in is theirs, and there is no
   Vercel CLI here. No environment variables are needed.
4. A custom domain, if the owner wants one, is set in Vercel by the owner.

## Out of scope

Analytics or cookies, a CMS, docs for older versions, other languages, a live code editor (code is
copyable, not editable on the page), and comments.

## Decided, and open

- **Decided:** the site is built on 0.5.0. 1.0.0 is the release that goes out with the site live,
  once the fixes it finds are in (ADR-008: 1.0 follows the first project in production).
- **Open, for the owner:** the site's name and domain.
