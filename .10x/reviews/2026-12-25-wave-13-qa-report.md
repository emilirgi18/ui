# QA report: @emilirgi/ui wave 13

**Date:** 2026-12-25 · **Branch:** `wave-13` · **Verdict:** Pass. Two bugs were found and fixed in
this pass (SignupForm on phones, the search page number); nothing is open in the wave.

## Results

| Check | Result |
|---|---|
| `npm run check` (types with recipes, lint, format, tests, contrast, build, check-dist, publint, attw, size) | pass; 98 test files, 1047 tests |
| axe on every story, light and dark | 295 × 2, 0 violations |
| Geometry against `main` (390, 820, 1440) | 825 views; six SignupForm stories at 390 moved by the fix, as intended; the live chart's clock |
| Recipe stories, 100% and 200% text | 20 stories × 3 widths: no sideways scroll |
| Touch, 390, coarse pointer | recipe controls 44px or more; package parts under 44px listed for the touch audit |
| Screenshots, light and dark, 1440 and 390 | 17 pages read on contact sheets |
| No-script posts, Chromium (Playwright) | signup urlencoded; application multipart with `cv=cv.pdf` |
| No-script posts, Firefox 162 (WebDriver BiDi, scripts off) | the same two posts |
| Price rule | 6 tests, each checked against a broken rule |
| Job application markup | 3 tests: multipart to its URL, a required CV input in `<noscript>`, no `required` on hidden inputs |
| Search URL input | 6 tests: markup escaped; five bad page numbers land on real pages |

## Bugs found and fixed

1. **SignupForm's field 24px on phones** (package, all SignupForm users under 640px). Fixed with
   `sm:flex-1`, patch changeset; commit `9dfa619`.
2. **Search page numbers from the URL** linked to pages that do not exist (998, 1.5). The recipe
   now keeps the page whole and in range; tested.
3. **Two `cv` entries without a script.** Documented: the server takes the entry with a file.
4. **Heading order** on trust and integrations, and **sideways scroll** on the calculator at 320
   and at 200% text. Fixed during R2 and R3, confirmed by the sweep.

## Open

None in the wave. The package parts under 44px on touch (Breadcrumbs links, SearchField's Clear,
SegmentedControl, NumberField, ContactDetails' email links) belong to the touch audit, which is
proposed separately. SearchField's Clear is already fixed on `fix-radio-tab-and-touch`.

## Not covered

Safari and WebKit, real phones, a screen reader by ear, a built Next.js or Vite app, and a real
server receiving the posts.
