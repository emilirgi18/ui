# SDE: wave-13

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-wave-13-design.md` · **ADR:** ADR-024 ·
**Branch:** `wave-13`

## What was built

- `recipes/`: 17 pages for one invented company (Fernlow). Each is a page component that takes its
  data as props, with Fernlow's as the defaults. Beside them:
  - `company.ts`: the facts, the plans and the price rule, with the sample proof under a "replace"
    comment;
  - `shell.tsx`: `SitePage` (SiteHeader, a Breadcrumbs trail on pages without a hero, SiteFooter)
    and `pageTop`;
  - `receipt.tsx`: the receipt line, Fernlow's signature;
  - `product-preview.tsx`: About's moment, the day list and invoice in an AppFrame;
  - three client files: `search-pagination.tsx`, `pricing-calculator-client.tsx` and
    `job-application-form.tsx`.
- `recipes/pages.ts` lists every page once, for two readers:
  - the stories: `recipes/recipes.stories.tsx`, group "Recipes", 20 stories (17 pages and three
    variants: nothing found, filtered, errors);
  - the test: `recipes/recipes.test.tsx`. It checks one h1 in `main` on every page, links only to
    `/`, `#`, `*.example` and `mailto:` on `.example`, and no phone, house number, `!` or emoji.
    It also checks no `style` prop and no import from `src/` or `dist/`, the page files against
    the registry, and the aliases against `package.json`'s exports.
- Wiring:
  - `recipes/tsconfig.json` (bundler resolution, `paths` to `src`), which `npm run typecheck` now
    runs too;
  - Storybook's stories glob and Vite aliases (exact regexes);
  - `@source '../recipes'` in `.storybook/preview.css`;
  - Vitest's include and the same aliases.
- The README's "Recipes" section: the table of 17 pages, notes on what to bring along, the invented
  proof, imports, server first and forms (the two `cv` entries without a script), and a Next.js
  `app/error.tsx` example. A patch changeset (`readme-recipes.md`) covers it.

## Fixed in the package

- **SignupForm on phones.** Under 640px the field stacks above the button. There its `flex-1` (a
  zero basis in a column) squeezed it from 44px to 24px: on the hero, the newsletter band, Closing
  with a form and the coming-soon recipe. The fix is `sm:flex-1`, with a patch changeset
  (`signup-field-height-on-phones.md`). The touch probe on the recipes found it; my screenshot
  review had missed it.
  - Geometry against `main`: only the six stories that hold a SignupForm moved, at 390, each by
    the field's 20px.

## Deviations from the spec

- **One story file** (`recipes.stories.tsx`) instead of one per page: one meta, and the pages listed
  once in `pages.ts`.
- **`recipes/tsconfig.json` with bundler resolution** instead of `paths` in the root
  `tsconfig.json`. Apps (Next.js, Vite) write relative imports without `.js`, so a copied file needs
  no change.
- **Breadcrumbs only on pages without a hero.** The header is fixed and a hero clears it itself, so
  a trail above a hero would sit under the header. The hero pages have none: about, services,
  coming soon, thank you and the error pages.
- **Short sections.** The package's Section is one or two screens tall, so a closing ActionBand sits
  inside the last section (`mt-auto`) instead of floating on its own.
- **Parts swapped:**
  - Thank you uses CentredHero instead of Closing: Closing carries a footer directory, and the
    shell has the footer.
  - Author uses an Avatar header instead of ArticleHeader, which is an article's.
  - Error 500 has no Callout: NotFound's link list carries the way to report it.
  - Maintenance uses NotFound's links instead of ContactDetails, and has no shell.
  - Integrations use `Mark`, as the package has no icon set.
  - Services keep the receipt line out of `Pricing`; the signature is on the calculator and the
    two previews.
- **Headings.** Trust and integrations add an h2 before their FeatureGrid, whose card titles can
  only be h3 or h4 (see the gaps).
- **The calculator.** It is one column until `lg`, and the period control reads Monthly / Yearly,
  with "A year costs ten months" as its description. The long label made the grid scroll sideways
  at 320 and at 200% text.

## Gaps: what the recipes write themselves

| Gap | Where | What a part would take |
|---|---|---|
| ContactForm sets no `encType`, so it cannot post a file to a URL | job application (its own form) | an `encType` (or `multipart`) prop for URL actions |
| FileUpload needs the script: its Choose button is React Aria's and its native input is `hidden`. With `isRequired` and native validation, that hidden input is `required`, so a browser with no script blocks the form without a word. Without a script the hidden input also posts an empty `cv` entry | job application (`validationBehavior="aria"`, a `<noscript>` native input; the server takes the `cv` entry that has a file) | a native file input until hydrated, as the choices got in wave 12; never `required` on a hidden input |
| Slider posts no value, as its thumbs take no `name` | pricing calculator (needs the script) | `name` on Slider, passed to the thumb |
| PeopleRow needs a photograph for each person | about (a local list with Avatar initials) | `photo` optional, initials in its place |
| NotFound prints `404` when `code` is left out | maintenance (`code={null}`) | no default code, or one only on the 404 page |
| Pagination's `href` is a function, so a server page cannot pass it | search results (`search-pagination.tsx`) | an `href` pattern string (`?page={page}`) |
| LogoRow's `logo` string is an image path; a name in words needs its own size | press (`text-small` text logos) | a text logo option |
| FeatureGrid's `titleLevel` takes only 3 or 4, so cards straight under an h1 skip a level | trust, integrations (an h2 added) | `titleLevel` 2 |
| The package has no icon set | integrations (`Mark` with a letter) | none needed; noted |
| No site part places a Breadcrumbs trail under the fixed header | shell (`pageTop` on a Wrap) | a `PageTop`, or a `trail` slot on the content headers |

Under 44px on a touch screen, all package parts and left to the touch audit: Breadcrumbs links
(20px), SearchField's Clear (36px, fixed to 44 on the unmerged `fix-radio-tab-and-touch` branch),
SegmentedControl (40px), NumberField (42px), and ContactDetails' email links (28px).

## Verification

| Check | Result |
|---|---|
| `npm run check` (typecheck with recipes, lint, format, 98 test files and 1032 tests, contrast, build, check-dist, size) | pass; every size line met |
| `npm run a11y` (axe, 295 stories × light and dark) | 0 violations, after the heading and calculator fixes |
| Geometry against `main` at 100% text, every story | only the six SignupForm stories at 390 (the fix) and the live chart's clock differ |
| Recipe stories at 390, 820, 1440, at 100% and 200% text | no sideways scroll |
| Touch probe (390, coarse pointer) | recipe-drawn controls 44px or more (sitemap rows 48px); the under-44 hits are package parts, listed above |
| Screenshots, light and dark, 1440 and 390 | read on contact sheets; fixes made: trail under the header, dead bands, press logos, calculator, SignupForm |
| No-script posts from the server HTML, Chromium (Playwright) and Firefox 162 (WebDriver BiDi, scripts off) | both forms post: the signup urlencoded to `/classes/notify`, the application multipart with the CV file, the other fields and the honeypot |

## Tech debt

- The recipe pages are checked by the stories, the a11y run and the recipes test. A part's change
  that breaks a recipe shows there, not in the part's own tests.
- `company.ts`'s sample proof stays invented and says so; the test cannot tell a pasted real quote
  from an invented one.
