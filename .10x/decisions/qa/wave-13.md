# QA: wave-13

**Date:** 2026-12-25 · **Branch:** `wave-13` · **Spec:** `specs/2026-12-25-wave-13-design.md` ·
**Built:** `decisions/sde/wave-13.md` · **Report:** `reviews/2026-12-25-wave-13-qa-report.md`

## Risk profile

- **Recipes are copied, not imported.** A mistake in a page is pasted into someone's app, where no
  test of ours runs. So the pages must be right as written: links, copy rules, no real people, and
  forms that post without a script.
- **The two pages with logic.** The pricing calculator's price rule decides what a studio is told
  it pays. The job application carries a file and must post with or without a script.
- **URL values.** The search page and the integrations filter take values a visitor can type into
  the address bar.
- **The package itself.** One part changed: SignupForm's field on phones.

## Strategy (risk first)

1. Unit tests for the price rule at the plan edges: each 100 started, a bigger plan that is
   cheaper, a year as ten months, a team past the biggest plan.
2. One interaction test of the calculator: Yearly, then a bigger team, read from the live region a
   screen reader hears.
3. The application's markup without a script: a multipart post to its URL, a required native CV
   input inside `<noscript>`, and never `required` on FileUpload's hidden input. Then real no-script
   posts in Chromium and Firefox.
4. Hostile URL input on the search page: a query with markup, and page numbers that are not a page.
5. Each new test was checked against a deliberately broken rule (a year of 12 months, extras
   rounded down, FileUpload on native validation, the page clamp removed), and each failed.
6. The sweeps the earlier waves use: a11y on every story in both themes, geometry against `main`,
   sideways scroll at 200% text, touch at 390, and screenshots in light and dark.

## Quality gates (all passed)

| Gate | Result |
|---|---|
| `npm run check` | pass; 1047 tests after QA (1032 at R4, 15 added); every size line met |
| Story sweep (axe) | 295 stories × light and dark: 0 violations |
| Geometry against `main`, 100% text | 825 views; only the six SignupForm stories at 390 (the fix) and the live chart's clock differ |
| Recipe stories at 390, 820, 1440, at 100% and 200% text | no sideways scroll |
| Touch (coarse pointer, 390) | recipe-drawn controls 44px or more; the under-44 hits are package parts, listed in the SDE note for the touch audit |
| No script (server HTML) | Chromium and Firefox 162: the signup posts urlencoded to `/classes/notify`; the application posts multipart with the CV file, the other fields and the honeypot |
| Price rule | 6 tests: the edges, the cheapest plan, the year, the fallback, the page's default price, and the live readout as answers change |
| URL input | a query with markup prints as text; `page` NaN, -3, 0, 2.5 and 999 all land on a page that exists |

## Bugs found and fixed in the wave

| Bug | Found by | Fix |
|---|---|---|
| SignupForm's field was 24px tall under 640px: the stacked column turned `flex-1` into a zero basis. Seen on the package's hero, newsletter band and Closing stories, and on coming soon | touch probe on the recipes (the screenshot review missed it) | `sm:flex-1`, patch changeset (`9dfa619`); geometry confirms only those stories moved |
| The search page passed `page` from the URL straight to Pagination, so `?page=999` linked to page 998 and `?page=2.5` to page 1.5 | QA probe with URL values | the recipe keeps `page` to a whole page that exists; 5 tests |
| Without a script the application sends two `cv` entries, one empty, and `formData.get('cv')` returns the empty one | the no-script post harness | README and the form's comment: take the entry that has a file (`getAll`) |
| trust and integrations put FeatureGrid's h3 straight under the h1 | a11y sweep | an h2 before each grid |
| The calculator scrolled sideways at 320 and at 200% text | a11y sweep and geometry | one column until `lg`; a short "Yearly" label with a description |

## Not covered

- Safari and WebKit; real phones; a screen reader listened to by ear.
- A Next.js or Vite app built from the copied files. The pages are typechecked with bundler
  resolution and rendered on the server in Vitest, but no app was built.
- No real server received the posts: the harness records what the browser sends.
- The no-script harness used the server HTML without the stylesheet; layout without a script was
  checked in the stories, not in that harness.
