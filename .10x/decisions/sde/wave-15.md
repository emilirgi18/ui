# SDE: wave-15 (docs site)

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-docs-site-design.md` · **ADR:** ADR-027 ·
**Site:** `~/Documents/ui-site`, branch `build` · **State:** S0, S1 and S2 done; S3 next

## Built so far

| Step | Site commit | What |
|---|---|---|
| Base app | `6b23060` | A fresh Next.js 16.5.3 app with Tailwind 4.3 (PostCSS plugin), React 19.1, TypeScript 5.9, as `create-next-app` makes it, written by hand (no `npx` of an uninstalled package); builds |
| Install test | `219fa81` | `npm install @emilirgi/ui` (0.5.0), the README's two stylesheet lines, its dialog example: 44 seconds of commands to a built, themed page with a working dialog |
| Frame | `5342609` | SiteHeader with the current section, ThemeSwitch (kept in `localStorage`, set before paint; in the bar from 1024px, in `menuEnd` below), SiteFooter `minimal`, docs pages as PageTop around DocsLayout, placeholders for `/`, `/docs`, `/examples`, an icon. axe 0 on every page at 1440, 390 and 320 in light and dark; no sideways scroll |
| Docs engine | `bd1e29e` | See below; proved on the Select page (Select, SelectItem, SelectSection) |
| Main page and guides | `691db5a` | See "The main page and guides (S2)": the main page, Install, Server Components, nine guides, an index page per entry, the changelog |

## The docs engine (S1)

- **One registry:** `content/docs.ts` lists every page (slug, title, one-line description, group,
  entry, `parts`). The route (`app/docs/[[...slug]]`, all static, unknown paths 404), the
  navigation, search and the tests read it. A page's text is `content/docs/<slug>.mdx`.
- **Generator** (`scripts/build-data.ts`, run by `predev` and `prebuild`, about 2.7 s) writes
  `generated/` (not committed): the API, a loader per page and per example, headings, the search
  index. It stops the build on a page without its MDX, a part the entry does not export, an example
  that does not exist or is on no page, a link to no page, and a part whose types import a module
  that is not installed.
- **API from the installed package only** (`lib/api.ts`): the TypeScript checker over the four
  entries' `.d.ts` gives 806 exports (297 parts, 36 functions, 1 hook, 8 values, 464 types) with doc
  comments and props; defaults come from the compiled `.js` (a destructured parameter, or a style
  recipe's `defaultVariants` in its own or an imported file: 384 props have one); where a part runs
  from its module's `'use client'`. Props declared outside the package fold into one list per
  package (React Aria's, React's), React Aria's deprecated names marked.
- **Code shown is code run:** `<Example name="forms/select/items" />` renders
  `examples/forms/select/items.tsx` and shows that file under it, coloured by Shiki at build time.
  Examples that hold state or pass functions start with `'use client'`; the rest are server files.
- **Page:** the MDX text in `Prose`, each Example outside it (Prose styles every descendant), then
  the API (the import line; per part its doc comment, where it runs, its props in a
  DescriptionList), then the types declared beside the parts. OnThisPage and PostPager from the
  same data.
- **Search:** SearchTrigger in the header (Ctrl+K, ⌘K, `/`), the index fetched once from the static
  `/search.json` and searched in the browser (camel-case names match by their words); `/search`
  answers a GET before any script, with SiteSearch and SearchResults.
- **Tests** (`node --test`, no new download): coverage (each value on exactly one page, each type
  beside a documented part or named; the published types and the modules export the same values)
  and content rules (`.example` contacts, no phone numbers, no house numbers, https links, no
  placeholder text, example lines within the 70-character code column, site links to pages).
  Two tests wait, marked `todo`: full coverage (3 of 342 values documented) until S6, and the
  adapter's runtime exports until `react-hook-form` is installed (a new download: asked for in S6).
  The content rules were probed with a page that breaks each one; all fail it.
- **Checked:** `next build` and `tsc` clean; axe 0 and no sideways scroll on `/`, `/docs`, Select,
  `/examples` and `/search` at 1440, 390 and 320 in light and dark (30 views); the Select page's 27
  claims in Chromium (every keyboard sentence, the description and the error wired to the control,
  the disabled option, the shown code equal to each file, Copy, both Shiki colours, every link, the
  search dialog, `/search` and the header link with scripts off, a 404 for an unknown path).
- **Seen, not fixed:** Ctrl+K within about 100 ms of Escape closing a Select's list does nothing
  (the list is still leaving); from 150 ms it opens the search.

## The main page and guides (S2)

- **Main page** (`/`), from the package's own parts only: a SplitHero beside a live orders screen in
  an AppFrame (a SegmentedControl switches the week; the chart is an AreaChart, a Sparkline on a
  phone, where the hero's picture is a short band); the four entries with their part counts read
  from the installed package (165, 84, 35, 13); a section of live parts (a DataTable to sort and
  search, a DatePicker that refuses weekends, a BarChart); the numbers each part is held to (7:1,
  44px, 121 parts that send no script, no network requests of its own) with links to six guides;
  three steps to start; a brand ActionBand. Every section is one screen at 1440x900 and 1024x768.
- **Getting started:** the introduction rewritten from the README, Install (this site's own
  `app/globals.css`, checked equal by a test; the corrected dialog example, live), Server Components
  (every part of every entry, server-safe or in the browser, read from the modules), Changelog.
- **Nine guides** from the README's facts: forms and server actions (a live ContactForm on a server
  function that checks and answers, stores and sends nothing; it answers the same as a plain post
  with scripts off), dark mode (a dark region of a light page, live), your brand (one set of parts
  in a sky brand, light and dark, live), touch screens, accessibility (what React Aria handles, what
  the package checks, what is yours, what the checks don't cover), motion, your router, links from
  data, the content security policy.
- **An index page per entry** lists every export (192, 100, 37, 13) in its groups: the app parts by
  the package's folders in the README's order, the site parts in `content/site-groups.ts` (13
  groups; the build stops on a site export in none or in two). Each name links to its page once it
  has one; until then search finds it there (399 search entries).
- **Changelog:** the package's CHANGELOG.md at tag v0.5.0, copied into the site (the package does
  not ship it: finding 8), split into releases, the commit hashes dropped, dated from npm's publish
  times, shown in the package's Changelog part. The build stops if its newest release is not the
  installed version.
- **Fixed in the engine:** MDX hands its wrapper one element, the page's content, so in S1 every
  example sat inside Prose after all; the wrapper now opens it into its blocks (examples and the
  releases outside Prose, checked in the browser). A code block whose first line is a file comment
  takes it as its title; two blocks of one name on a page stop the build (axe found two scroll
  regions named "css code" at 390px).
- **Header:** the default `centre` bar wraps the theme buttons to two rows at 1024px (S0 checked
  1440, 390 and 320 only); `variant="split"` fits the action, the search and the theme choice. Get
  started now goes to Install (it went to /docs, the same as the Docs link).
- **Deviations:** no section for the example apps on the main page until S7 builds them (a card to
  an app that does not exist would be a promise); no size budgets there, since the published package
  does not state them (they are the repository's CI limits).
- **Checked:** `next build` and `tsc` clean; `npm test` 13 pass, 2 todo; axe 0, no sideways scroll
  and no console error on all 20 pages at 1440, 390 and 320 (six of them in light and dark at all
  three); the main page shot section by section at 1440, 1024, 390 and 320; 31 claims in Chromium
  (the hero's week by pointer and keyboard; sort, search, a weekday and a refused Saturday; the
  contact form's browser check, the action's answer under its field with focus and the typed values
  kept, the thanks; the dark region's ground; the brand's button colours; the changelog's five
  releases, dates and no hashes; every export listed; the run-where counts; code titles; search for
  an export with no page; 98 links and anchors; examples and releases outside Prose; no console
  error), and S1's 27 again.

## The install test (the 1.0 checklist's "quick to adopt")

- **Path:** three steps from the README, nothing missing for a render: the install, `@import` and
  `@source` in `globals.css`, the example page. `next build` clean (TypeScript included).
- **Result:** the orange action, 44px controls, the dialog opens with focus inside, a required field
  refuses an empty send.
- **Timing caveat:** npm served 0.4.0 for a few minutes after the release (its cache and the
  registry's download route lagged); a new user would not meet that.

## Findings for the package

| # | Part | What the site met | Fix | State |
|---|---|---|---|---|
| 1 | README install example | `onSubmit={close}` lets the browser submit the form: the page reloads to `/?` and focus is lost; the dialog only seems to close | `preventDefault()` then `close()` | Fixed on the ui repo's `fix-readme-install-example` (`2f3fa67`, patch), not pushed |
| 2 | README install example | The form has no spacing: Send touches the field (0px) | `Stack as="form" gap={4}` (the package's own layout part) | Same commit |
| 3 | SiteHeader and ThemeSwitch docs | ThemeSwitch put in `end` wraps to two rows on a 390px bar (on purpose, for large text). The README's header example shows the two places for a LanguageSwitch (`end` hidden under a width, `menuEnd`) but not for ThemeSwitch. At 1024px the `centre` bar with an action, the search and the switch wraps the switch to two rows too; `split` fits | The docs site's SiteHeader and ThemeSwitch pages show both places and what fits `end` at 1024px | Docs, in S4/S5 |
| 4 | Doc comments | 996 of the 2,176 props the package declares have no doc comment, and 15 parts have none (Heading, FieldLabel, PopoverArrow, MenuItem, MenuSeparator, TabList, Tab, TabPanel, TableHeader, TableBody, Column, Row, Cell, RuledRow, TagFilter). The props tables come from the types, so those rows show a type and no words | Doc comments in the package, written part by part as S3 to S6 write each page, released as 0.5.x; the site then moves to it | Open |
| 5 | README, CodeBlock | The README's Shiki pair, `github-light` and `github-dark`, fails 4.5:1 on CodeBlock's own grounds: in light the orange and red go down to 3.02:1, in dark the comments are 2.77:1 (measured over every colour each theme gives the site's examples). `github-light-default` and `github-dark-default` keep 4.64:1 and 4.58:1 | The README (and the CodeBlocks story's fixture) uses the `-default` pair | Open |
| 6 | Prose | Prose styles every descendant (`:where([data-slot='prose']) :where(ul, a, …)`), with no way out, so a live part inside it takes the text styles. The site keeps each example outside Prose (from S2 for certain: see the engine fix above) | An escape (`data-prose="off"` on a block) for docs and help pages that show parts in their text | Open, to decide |
| 8 | The package's files | 0.5.0 does not ship its CHANGELOG.md: `files` is `dist` and `bin`, and npm 7 and later no longer add a changelog by themselves. A site or an app can't show the notes of the version it installed | Add `CHANGELOG.md` to `files` (0.5.x); the site then reads it from `node_modules` in place of its copy | Open |
| 9 | ContactForm (any field with the browser's check) | After the browser stops an empty send, the error under the field still being typed in clears when that field blurs. The press on Send blurs it, the button moves up (27px on the forms guide at 1440) before the release, and the first click after fixing the last field does nothing; the second sends. Seen in Chromium with the pointer | Keep the error's room until the next send, or clear a shown error as the field changes rather than on blur | Open |
| 7 | Select's story and tests | They use `defaultSelectedKey` and `onSelectionChange`, which React Aria 1.23 deprecates on Select for `defaultValue` and `onChange` (the site's examples use the new names) | Move the story and tests to the new names | Open |

Not the package's: the base app had no `favicon.ico` (a 404 in the console); the frame adds an icon.
Next.js 16.5's build writes an `AGENTS.md` (a note for coding tools); it is committed, as in a
`create-next-app` project, since it comes back on every build.
