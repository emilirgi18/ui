# Handoff

**From:** Strategy, design and planning (wave 15, docs site) · **To:** SDE

- **Build:** S0–S9 in `decisions/engineering-manager/wave-15.md`, approaches in
  `decisions/senior-engineer/wave-15.md`, ADR-027 (its own app on the published package; code shown
  is code run; props from the published `.d.ts`; a coverage test).
- **Where:** `~/Documents/ui-site`, its own git, `@emilirgi/ui@0.5.0` from npm. Nothing to GitHub or
  Vercel until it works and the owner says so.
- **Released:** Version PR #9 merged on the owner's word (2026-12-25, `df9e32c`); Release publishes
  0.5.0. The `NPM_TOKEN` secret is still the owner's to delete.
- **Hold to:** package fixes in the ui repo on their own branch, as 0.5.x; the recipes' content
  rules for every example.

## History

### From: DevOps (wave 14 merge) · To: the owner (publish, when they choose)

- **Done:** the radio and touch fix pushed (`c1ae5d9..0ba59bc`), then wave 14 merged into `main` (a
  fast-forward to `95b7f4c`) and pushed, on the owner's word ("Yes, push both", 2026-12-25). Version
  PR #9 then covers waves 7–14 and the fixes: five new changesets (four minor, one patch).
  `decisions/devops/wave-14.md`.
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.
- **Watch:** `/site` is 108.89 of 109 kB; the next part there needs the limit raised or a trim. One
  Select test flaked once.
- **This note:** committed on the local branch `state-wave-14-delivery`, not pushed; it joins `main`
  with the next wave, as wave 13's did.
- **Next wave:** the roadmap's next, after a brainstorm with the owner.

### From: QA + Security (wave 14) · To: the owner (merge and push), then DevOps

- **Verified:** wave 14 on `wave-14`, branched from `main` at `0ba59bc`. QA pass
  (`reviews/2026-12-25-wave-14-qa-report.md`), security pass
  (`reviews/2026-12-25-wave-14-security-review.md`). Built: `decisions/sde/wave-14.md`.
- **What it brings:** the dark ground `#202023` with a `#2a2a2e` surface; every control 44px to a
  finger; FileUpload, Slider and ContactForm post without a script; Pagination patterns, PeopleRow
  and LogoRow without pictures, `titleLevel` 2, PageTop; the recipes use them. Found in
  verification and fixed: focus and jumps landing under the fixed header (patch).
- **Owner's word needed:**
  - push `main` (the radio and touch fix, 2 commits ahead of `origin/main`);
  - merge `wave-14` into `main` (a fast-forward) and push. Version PR #9 then covers waves 7–14.
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.
- **Watch:** `/site` is 108.89 of 109 kB; the next part there needs the limit raised or a trim.
  One Select test flaked once.
- **Not covered:** Safari, real phones, a screen reader by ear, a built Next.js app.

### From: Strategy, design and planning (wave 14) · To: SDE

- **Build:** D, T, F, C, R, V in `decisions/engineering-manager/wave-14.md`, approaches in
  `decisions/senior-engineer/wave-14.md`, ADR-025 (dark ground) and ADR-026 (string patterns,
  FileUpload's native input, PageTop).
- **Hold to:** additions only; NotFound keeps `404`; the light theme does not change.
- **Elsewhere:** `main` holds the radio and touch fix, rebased on wave 13, not pushed. Pushing waits
  on the owner's word.

### From: DevOps (wave 13 merge) · To: the owner (publish, when they choose)

- **Done:** wave 13 (recipes) merged into `main` (a fast-forward from `a90bfaa` to the verified
  branch) and pushed on the owner's word ("Yes", 2026-12-25). The push updates Version PR #9, which
  then covers waves 7–13 and the fixes. Wave 13 adds two patch changesets: the README's Recipes
  section, and SignupForm's field kept at 44px on phones.
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.
- **Open:**
  - `fix-radio-tab-and-touch` merged into `main` on the owner's word (2026-12-25), replayed on top
    of wave 13.
  - The touch audit is proposed separately. Breadcrumbs, SegmentedControl, NumberField and
    ContactDetails' links are under 44px on touch (`decisions/sde/wave-13.md`).
  - The package gaps the recipes work around are listed in the same note, for a later wave.
- **Next wave:** the roadmap's next, after a brainstorm with the owner.

### From: QA + Security (wave 13) · To: the owner (merge), then DevOps

- **Verdict:** QA pass, security pass after one fix. See `reviews/2026-12-25-wave-13-qa-report.md`
  and `reviews/2026-12-25-wave-13-security-review.md`; notes in `decisions/qa/wave-13.md` and
  `decisions/security/wave-13.md`. Nothing is open in the wave.
- **What `wave-13` holds:**
  - 17 recipe pages in `recipes/`, with stories and tests;
  - the README's Recipes section;
  - two patch changesets: the README, and SignupForm's field kept at 44px on phones.
- **Ask the owner:** merge `wave-13` into `main` and push. Nothing happens without their word.
  `fix-radio-tab-and-touch` also waits; the two branches touch `status.md` and `handoff.md`, a
  small conflict to settle at merge.
- **Not covered:** Safari and WebKit, real phones, a screen reader by ear, a built Next.js app.
- **Owner's, when they choose:** publish Version PR #9; delete the `NPM_TOKEN` secret.

### From: SDE (wave 13, R0–R4) · To: QA + Security

- **What was built:** `decisions/sde/wave-13.md`. That is 17 recipe pages for Fernlow in
  `recipes/`, each with a story (group "Recipes", 20 stories) and covered by
  `recipes/recipes.test.tsx`. The aliases sit in `recipes/tsconfig.json`, `.storybook/main.ts` and
  `vitest.config.ts`. The README has a Recipes section, and there are two patch changesets: the
  README, and SignupForm's field kept at 44px on phones.
- **Test hardest:** the job application without a script. It posts multipart with two `cv` entries,
  one empty, and the README tells servers to take the one with a file. Also:
  - the calculator's price rule (`quote` in `company.ts`) at the plan edges;
  - links: only `/`, `#` and `.example`;
  - the invented proof, marked as such;
  - SignupForm's one-class fix across its stories.
- **Security focus:** no data leaves the page except through your own `action`. Also check the
  honeypot, the CV checked again on the server (the README says so), no `style` prop, no
  `dangerouslySetInnerHTML`, and no real people, addresses or phone numbers.
- **Checks already run:** `npm run check` passed with 1032 tests; a11y found 0 violations across
  295×2; geometry against `main` changed only where SignupForm is; touch sizes and screenshots in
  light and dark were reviewed; no-script posts were tried in Chromium and Firefox.
- **Elsewhere:** the radio and touch fix waits on `fix-radio-tab-and-touch` for the owner's merge
  word. A touch audit is proposed on its own; the under-44 package parts the recipes use are listed
  in the SDE note.

### From: Strategy, design and planning (wave 13) · To: SDE

- **Build:** R0–R4 in `decisions/engineering-manager/wave-13.md`, approaches in
  `decisions/senior-engineer/wave-13.md`, ADR-024 for `recipes/` and the aliases.
- **Hold every page to:** the unslop direction and copy rules (`decisions/product-manager/wave-13.md`)
  and the staff engineer's patterns (`decisions/staff-engineer/wave-13.md`).
- **Known gaps already:** ContactForm sets no `encType`; Slider posts no value; PeopleRow needs a
  photo for each person; Pagination's `href` is a function, so a server page puts it in a client
  file; the package has no icon set.
- **Elsewhere:** the radio and touch fix waits on `fix-radio-tab-and-touch` for the owner's merge
  word; a touch audit is proposed on its own.

### From: Brainstorm (wave 13, recipes) · To: the owner (spec review), then CTO + PM

- **Spec for review:** `specs/2026-12-25-wave-13-design.md`: 17 pages for one invented company
  (Fernlow), typed files in `recipes/` importing `@emilirgi/ui` as an app would (aliased to `src`),
  a story and a server-render test each, a README table; gaps written locally and listed. The
  package and its size lines do not change.
- **Ask the owner:** approve the spec or say what to change. Then strategy, design (ADR-024 for
  `recipes/` and the aliases) and planning, on branch `wave-13`.
- **Elsewhere:** the radio tab and touch fix waits on branch `fix-radio-tab-and-touch` for the
  owner's merge word (its handoff is on that branch); a touch audit is proposed on its own.
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.

### From: SDE (fix: radio tab stop and touch buttons) · To: the owner (merge and push)

- **Done, on branch `fix-radio-tab-and-touch` (not merged):** before the script, Tab enters a radio
  group on the radio picked now (RadioGroup, TimeSlots, RatingInput, ProductHeader's options), and
  SearchField's Clear and ComboBox's open button are 44px on a touch screen. Notes:
  `decisions/sde/fix-radio-tab-and-touch.md`; a patch changeset.
- **Checked:** 966 tests; a11y 275 × 2 clean; geometry against `main` identical (825 views at 100%
  and 200%, the live chart's clock aside); Chromium and Firefox by hand; app set 243.29 of 244 kB.
- **Ask the owner:** merge `fix-radio-tab-and-touch` into `main` and push (updates Version PR #9).
- **Open, found on the way:** older controls under 44px on touch (tag Remove, Toast's action,
  SideNav's chevron, breadcrumb links, segments, steppers, standalone text links), on `main` too;
  proposed as a touch audit of its own.
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.

### From: DevOps (wave 12 merge) · To: the owner (publish, when they choose)

- **Done:** wave 12 (charts, `@emilirgi/ui/charts`) merged into `main` (a fast-forward from
  `a06f5e0` to the verified branch) and pushed on the owner's word ("Yes, merge and push",
  2026-12-24). The push updates Version PR #9, which then covers waves 7–12 and the fixes (0.5.0:
  wave 12's minor changeset and the earlier ones).
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.
- **Open:** SearchField's Clear is 36px on a touch screen (since wave 1); before the script, Tab
  enters a RadioGroup on the server's choice (`decisions/sde/fix-choices-before-script.md`).
- **Next wave:** the roadmap's next, after a brainstorm with the owner.

### From: QA + Security (wave 12, verification) · To: the owner (merge and push), then DevOps

- **Verdict:** QA pass, security pass after one fix (`1729026`: colour slots read the `colors`
  map's own keys only). Reports: `reviews/2026-12-24-wave-12-qa-report.md`,
  `reviews/2026-12-24-wave-12-security-review.md`; notes `decisions/qa/wave-12.md`,
  `decisions/security/wave-12.md`.
- **Gates:** 958 tests; sweep 275 × 2 clean; geometry against `main` identical (702 views at 100%
  and 200%); `/charts` 36.95 of 60 kB.
- **Ask the owner:** merge `wave-12` into `main` and push. The push updates Version PR #9 with a
  minor changeset for `/charts`. Never merge PR #9 without the owner's word.
- **Owner's, when they choose:** publish Version PR #9; delete the `NPM_TOKEN` secret.

### From: SDE (wave 12, build) · To: QA + Security

- **Built:** W0–W6 on `wave-12`: `ab81872`…`af09c8c` (W0 `6b87b1a`, W1 `28c6dd4`, W2 `921db2e`, W3
  `f5d136f`, W4 `22baf55`, W5 `61868d3`, W6 `af09c8c`). Notes per batch: `decisions/sde/wave-12.md`.
- **Test:** every ready-made by keys, pointer and table; no script and hydration under a strict CSP;
  Firefox; 320px and 200% text; touch targets; the live story over minutes; 50,000 points.
- **Review:** CSV formula guard, any path from data to CSS or HTML, the canvas's reads, the cost of
  huge data.

### From: Engineering Manager + Senior Engineer (wave 12, planning) · To: SDE

- **Plan:** `decisions/engineering-manager/wave-12.md` (W0–W6, 28 tasks); approach in
  `decisions/senior-engineer/wave-12.md`; ADR-023.
- **Start:** W0 spike T0.1–T0.5, results in `decisions/sde/wave-12.md`.
- **Ask the owner** only past 60 kB brotli for `/charts`, and for merging and pushing.

### From: Architect + Staff Engineer (wave 12, design) · To: Engineering Manager + Senior Engineer

- **ADR-023:** `/charts` entry; our own maths; `Chart` reads its layer children in one pass (lazy
  Server Component references resolved); server-safe ready-mades; width-free geometry (x as
  percentages, paths in a stretched nested SVG, y in pixels); tokens and static classes;
  `role="application"` plot with a live readout; canvas past 5,000 marks; live as a window.
- **Notes:** `decisions/architect/wave-12.md`, `decisions/staff-engineer/wave-12.md`.
- **Next:** the plan (W0–W6 tasks), then build without stops; ask the owner only past 60 kB and for
  merging and pushing.

### From: CTO + Product Manager (wave 12, strategy) · To: Architect + Staff Engineer

- **Spec:** `specs/2026-12-24-wave-12-design.md` (approved 2026-12-24). Branch `wave-12`.
- **Decided (owner):** every extra chart group, pie and donut, our own SVG with no new dependency,
  live and very large data, a core frame with layers and ready-mades, one wave in batches, `index`
  in place of two y-axes. Notes: `decisions/cto/wave-12.md`, `decisions/product-manager/wave-12.md`.
- **Next:** ADR-023 and the design notes; then planning; then W0–W6 without stops. Ask the owner only
  if `/charts` would pass 60 kB, and for merging and pushing.
- **Owner's, when they choose:** publish Version PR #9; delete the `NPM_TOKEN` secret.

### From: DevOps (wave 11 merge) · To: the owner (publish, when they choose)

- **Done:** wave 11 and the choices fix merged into `main` (a fast-forward from `fa73f06` to the
  verified branch) and pushed on the owner's word ("Yes, merge and push", 2026-12-24). The push
  updates Version PR #9, which then covers waves 7–11 and the fixes (0.5.0: wave 11's minor
  changeset, the choices fix's patch).
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.
- **Open:** SearchField's Clear is 36px on a touch screen (since wave 1); before the script, Tab
  enters a RadioGroup on the server's choice (`decisions/sde/fix-choices-before-script.md`).
- **Next wave:** the roadmap's next, after a brainstorm with the owner.

### From: QA + Security (wave 11, verification) · To: the owner (merge and push), then DevOps

- **Verdict:** QA pass, security pass, no findings open in the wave. Reports:
  `reviews/2026-12-23-wave-11-qa-report.md`, `reviews/2026-12-23-wave-11-security-review.md`;
  notes `decisions/qa/wave-11.md`, `decisions/security/wave-11.md`.
- **Branch:** `wave-11`, W0–W5 and the verification fixes committed. A fast-forward of `main`
  (`fa73f06`) when the owner says so; then push. Release: the minor changeset joins Version PR #9
  (0.5.0), published only on the owner's word.
- **Size:** app set 243.13 kB, line 244 (the owner's rule: ask again past 260).
- **Fixed after verification, on the owner's "Fix the checkbox":** a box, switch, radio or time
  chosen before the script now shows at once and stays (`decisions/sde/fix-choices-before-script.md`,
  patch changeset); a ContactForm test race fixed apart. Checks, a11y and geometry rerun: clean.
- **Owner's, when they choose:** publish Version PR #9; delete the `NPM_TOKEN` secret.

### From: SDE (wave 11, W0–W5) · To: QA + Security

- **Spec:** `specs/2026-12-23-wave-11-design.md` (approved). **ADR:** ADR-022. Plan:
  `decisions/engineering-manager/wave-11.md`; approach per task: `decisions/senior-engineer/wave-11.md`.
- **Run:** the owner asked for the whole wave without stops between batches. Record and commit each
  batch; ask the owner only if the app set would pass 260 kB, and for merging and pushing.
- **Done:** W0 (spike), W1 (fields and frame), W2 (sign-in forms on `account/form-parts.tsx`), W3 (onboarding and security), W4 (billing and team; MemberList saves a role with a button, not on change: see sde), W5 (README, ADR-022 built, changeset, no-script and hydration harnesses, geometry). **Next:** verification (QA and security), then the owner's word on merging and pushing.
- **Watch:** the app set is 242.79 of 243 kB after W5 (owner asked again past 260); nothing may import `account`; a
  password never goes back into server HTML.
- **Owner's, when they choose:** publish Version PR #9; delete the `NPM_TOKEN` secret.

### From: DevOps (wave 10 merge) · To: the owner (publish, when they choose)

- **Done:** wave 10 merged into `main` (a fast-forward from `eb416b3` to the verified branch) and
  pushed on the owner's word ("Yes, merge and push", 2026-12-22). The push updates Version PR #9,
  which then covers waves 7–10 and the fixes.
- **Owner's, when they choose:** publish Version PR #9 (0.5.0); delete the `NPM_TOKEN` secret.
- **Open:** SearchField's Clear is 36px on a touch screen (since wave 1), for the next forms work.
- **Next wave:** the roadmap's wave 11, after a brainstorm with the owner.

### From: QA and Security (wave 10) · To: DevOps (merge, on the owner's word)

- **Verdict:** pass after the review fixes. Reports: `reviews/2026-12-22-wave-10-qa-report.md`
  and `reviews/2026-12-22-wave-10-security-review.md`; notes in `decisions/qa/wave-10.md` and
  `decisions/security/wave-10.md`.
- **Release readiness:** `npm run check:full` green (751 tests, a11y 210 × 2 clean), geometry
  unchanged against wave 9, a minor changeset (`wave-10-docs-help-and-updates.md`). `/site` is
  108.13 kB against the owner's 109 kB line.
- **Next, on the owner's word only:** merge `wave-10` into `main` (a fast-forward from `eb416b3`
  if `main` hasn't moved) and push. Merging adds wave 10 to the open Version PR #9; publishing
  waits on the owner's word.
- **Open:** SearchField's Clear is 36px on a touch screen (since wave 1). Deleting the
  `NPM_TOKEN` secret is still the owner's.

### From: SDE (wave 10, W5) · To: QA and Security (wave 10 verification, on the owner's word)

- **Done:** W0–W5, every part in the spec, with the README, a minor changeset, ADR-021's built
  update and the size lines. Notes: `decisions/sde/wave-10.md`; spec
  `specs/2026-12-21-wave-10-design.md`.
- **To test:**
  - Hydration: what a visitor does before the script (a switch turned, a theme chosen, text typed
    in the search box or the comment) stays when it arrives.
  - The search dialog: the shortcuts with a page holding SiteSearch and SearchTrigger, slow and
    failing `onSearch`, aborts, the phone layout at 320 with 200% text.
  - ThemeSwitch with `action` and `onChange` together; LanguageSwitch inside SiteHeader's sheet
    (Escape closes the menu, not the sheet).
  - TagFilter in place with the app's own `history.state`.
- **To review (security):** links from data through `safeHref` (every part, the `evil` cases);
  `CodeBlock`'s `html` (the app's own build only); `jsonLd`'s escaping; the forms' fixed names and
  what the README tells the server to check; Share's new-tab links (`noopener noreferrer`).
- **Open:**
  - SearchField's Clear is 36px inside the field on a touch screen (since wave 1).
  - `/site` is at 108.22 kB against a 109 kB line. Ask the owner before it passes 120 kB.
  - Two geometry lines follow the clock: `location-status` (Places) and `hours-status` (contact).
- **Then:** merging `wave-10` into `main` and pushing need the owner's word.

### From: SDE (wave 10, W4) · To: SDE (W5 release prep, on the owner's word)

- **Done:** W0–W4, every part in the spec. Notes: `decisions/sde/wave-10.md`.
- **W5 next:**
  - The server-render block for the whole wave, with the `evil` links (batches 1–4 each have one;
    merge or keep). check-dist. `npm run check`.
  - README:
    - the new parts and their form field names (`theme`, `cookies`, `intent`, `helpful`,
      `comment`, `page`);
    - `<html data-theme>` from the app's cookie (no flash), and that a choice in `localStorage`
      shows the device's theme until the script runs;
    - the header recipe: LanguageSwitch `menu` in `end` with `max-md:hidden`, and `list` in
      `menuEnd`;
    - Shiki's inline styles and CSP.
  - A minor changeset. ADR-021's built update.
  - Size lines:
    - new lines for the search dialog, ThemeSwitch, CookieSettings, CodeBlock, Share, and the
      server-safe docs and updates parts;
    - the "wave 6 blocks (server-safe)" line holds TagFilter, now a client part: rename or split.
  - Geometry against `main` at 100% and 200% text; the sweeps.
- **Watch:**
  - `/site` is at 108.22 kB against a 109 kB line. Ask the owner before it passes 120 kB.
  - Two geometry lines follow the clock: `location-status` (Places) and `hours-status` (contact).

### From: SDE (wave 10, W3) · To: SDE (W4, on the owner's word)

- **Done:**
  - W0: `data-theme="system"`.
  - W1: the server-safe parts.
  - W2: DocsLayout and CodeBlock.
  - W3: search. SiteSearch (a GET form), SearchResults (server-safe), the dialog on `/site`'s
    Modal with the shared shortcut, and SearchTrigger.
  - Notes: `decisions/sde/wave-10.md`.
- **W4 next:**
  - ThemeSwitch: `onChange`, `action` or both; `compact`.
  - LanguageSwitch: `menu`, a `<details>` that closes on Escape and an outside press once
    hydrated; `list`.
  - SiteHeader `menuEnd`.
  - CookieSettings, with CookieBar's `settings`.
  - Share, reusing `copyText`.
  - Helpful.
  - TagFilter `onChange`.
  - The before-script cases.
- **Watch:**
  - `/site` is at 105.67 kB against a 106 kB line. Raise it by what each batch adds, and ask the
    owner before it passes 120 kB.
  - A header with SearchTrigger and LanguageSwitch in `end` crowds 390px at 200% text. Put one in
    `menuEnd`.
  - The geometry baseline's `site-places--branches` line follows the clock; ignore that one span.


### From: SDE (wave 10, W2) · To: SDE (W3, on the owner's word)

- **Done:**
  - W0: `data-theme="system"`.
  - W1: the server-safe parts.
  - W2: DocsLayout and CodeBlock, with `lib/copy.ts`.
  - Notes: `decisions/sde/wave-10.md`.
- **W3 next:**
  - `search-marks.ts`;
  - SiteSearch (a GET form) and SearchResults;
  - the search dialog on `/site`'s Modal and Dialog, with SearchTrigger. Newest answer wins;
    abort on close; Ctrl/Cmd+K and `/`.
- **Watch:**
  - `/site` is at 102.13 kB against a 103 kB line. Raise it by what each batch adds, and ask the
    owner before it passes 120 kB.
  - Share (W4) reuses `copyText`.


### From: SDE (wave 10, W0 and W1) · To: SDE (W2, on the owner's word)

- **Done:**
  - W0: `data-theme="system"`.
  - W1: the server-safe parts and helpers.
  - Notes: `decisions/sde/wave-10.md`.
- **W2 next:** DocsLayout and CodeBlock (`lib/copy.ts` with it). The senior engineer's approach
  stands: the phone fold and nested groups are `<details>`; CodeBlock's region takes focus only
  when it overflows.
- **Watch:**
  - `/site` is at 100.94 kB against a 101 kB line. Raise it by what each batch adds, and ask the
    owner before it passes 120 kB.
  - SiteHeader's `menuEnd` lands in W4, with LanguageSwitch.


### From: EM + Senior Engineer (wave 10, planning) · To: SDE (W0 spike, then W1)

- **Plan:** `decisions/engineering-manager/wave-10.md` (W0–W5, 30 tasks); approach per part in
  `decisions/senior-engineer/wave-10.md`.
- **W0 first:**
  - T0.1: `data-theme="system"` against every story's geometry and contrast.
  - T0.2: the search dialog's keyboard and size.
  - T0.3: a `<details>` LanguageSwitch in the 320px header.
  Each has a fallback in the plan's risks.
- **Rules:** `/site` under 120 kB (ask the owner before); every form ContactForm's shape; text,
  never HTML, from search and status data; merges and pushes only on the owner's word.


### From: Architect + Staff Engineer (wave 10, design) · To: EM + Senior Engineer (planning)

- **ADR-021** (accepted):
  - all in `/site`;
  - search as a page plus a dialog fed by `onSearch`, built on `/site`'s Modal and Dialog with link
    results, not CommandPalette (about 18 kB saved);
  - ThemeSwitch keeps a choice through `onChange`, `action` or both;
  - `data-theme="system"` in CSS;
  - CodeBlock takes the app's HTML;
  - `<details>` menus;
  - `jsonLd` escaping;
  - TagFilter in place only with `onChange`.
- **Notes:** `decisions/architect/wave-10.md` (boundaries, geometry, failure modes) and
  `decisions/staff-engineer/wave-10.md` (files, tests, stories).
- **Plan W0 first:** `data-theme="system"` against every story; the dialog's size; LanguageSwitch
  in SiteHeader's `end` at 320px.


### From: CTO + PM (wave 10, strategy) · To: Architect + Staff Engineer (design)

- **Spec:** `specs/2026-12-21-wave-10-design.md`, approved ("Spec is a go"), proposed rows included.
- **Decided:**
  - all in `/site`, its line asked again past 120 kB;
  - search as a page plus a dialog fed by the app;
  - ThemeSwitch keeps a choice through `onChange`, `action` or both.
- **For design:**
  - Build the search dialog on the Modal and Dialog `/site` already has, with results as links.
    CommandPalette would add about 20 kB (`decisions/cto/wave-10.md`). Record it in ADR-021 as a
    change from the spec.
  - Spike `data-theme="system"` against every story.
- **Owner actions open:** publishing Version PR #9; deleting the `NPM_TOKEN` secret.


### From: SDE (fix: text typed before the script) · To: the owner

- **Fixed** on branch `fix-typed-before-script`, merged into `main` and pushed on the owner's word
  (2026-12-21): text typed while the page's script
  loads stays in every text, search, number and colour field, in ContactForm, SignupForm and
  Booking, and through the React Hook Form adapter. Notes: `decisions/sde/fix-typed-before-script.md`.
- **Limits** (README): a TextArea that starts with text gets it back as React hydrates. NumberField
  and ColorField post their starting value until the script runs.
- **Release:** patch changeset; it joins Version PR #9 (still 0.5.0). Publishing is merging #9: the
  owner's call.
- **Owner actions open:** publishing Version PR #9; deleting the `NPM_TOKEN` secret.


### From: DevOps + SRE (wave 9, delivered) · To: the owner

- **Delivered:** wave 9 merged into `main` (a fast-forward from `c917486`) and pushed on the owner's
  word, 2026-12-21. Notes: `decisions/devops/wave-9.md` (release, rollback) and
  `decisions/sre/wave-9.md` (budgets, runbook).
- **Release:** Version PR #9 now ships waves 7, 8 and 9 as 0.5.0. Publishing is merging it: the
  owner's call.
- **Open, separate:** ContactForm and SignupForm lose text typed before the page's script (React
  Aria's text fields in `src/forms`, released in 0.4.0).
- **Owner actions open:** publishing Version PR #9; deleting the `NPM_TOKEN` secret.


### From: QA + Security (wave 9, phase 5) · To: the owner, then DevOps (merge and release)

- **Verdict:** pass after the review fixes (`b08ca99`). Reports:
  - `reviews/2026-12-21-wave-9-qa-report.md` and `-security-review.md`;
  - `decisions/qa/wave-9.md` and `decisions/security/wave-9.md`.
- **Fixed in review:**
  - choices and quantities made before the script are kept when it arrives;
  - the look before the script follows the native radios;
  - labels take `$` as written;
  - swatch `url(` colours are drawn empty;
  - the cart and stars at 320px with 200% text.
- **Open, separate:** ContactForm and SignupForm (React Aria's text fields in `src/forms`, released
  in 0.4.0) lose text typed before the script. Same cause; a fix of its own.
- **Release:** branch `wave-9` (not pushed), minor changeset `wave-9-shop-and-places.md`. Merging
  into `main` and pushing only on the owner's word. Version PR #9 (0.5.0) is still open; publishing
  is the owner's call.
- **Owner actions open:** publishing Version PR #9; deleting the `NPM_TOKEN` secret.


### From: SDE (wave 9, implementation complete) · To: QA + Security (phase 5)

- **Built:** every wave 9 part on branch `wave-9`; notes per batch in `decisions/sde/wave-9.md`,
  ADR-020's "built" update, README "Shop and places", changeset `wave-9-shop-and-places.md`.
- **Test hardest:**
  - The forms' posts: names and pairs, `formFields`, before the script and with a React action.
  - The cancelled form resets in ProductHeader and Cart; the cart's timed post (once per pause, and
    never with a URL); Enter in a quantity; focus after Remove.
  - Option moves ("Not available") with three options; photos that follow the options.
  - BeforeAfter on touch; ScrollRow's items at 320px.
  - SiteHeader `end` at 320px (200% text is a known limit).
- **Security:**
  - Every URL the parts render (`href`, `full`, `mapUrl`, `checkout.href`) is a plain `<a href>`,
    relying on React's block of `javascript:`.
  - Swatch colours are SVG `fill` attributes from the app.
  - Posted values are the app's to check (README).
- **Owner actions open:** publishing Version PR #9 (0.5.0); deleting the `NPM_TOKEN` secret. Merging
  `wave-9` and pushing only on the owner's word.


### From: SDE (wave 9, W4) · To: SDE (W5, release prep)

- **Built:** every wave 9 part; W4's Cart notes in `decisions/sde/wave-9.md` (W4).
- **Next, W5:**
  - The README: the shop and places, every form's field names, an `Intl.NumberFormat` example, the
    CSP list (BeforeAfter's `--split` and track), SiteHeader's 320px note, and that posting before
    the script needs a URL or a server action.
  - ADR-020 final; a minor changeset.
  - The last geometry and sweeps against `c917486`.
- **Size:** `/site` 96.61 of 100 kB; every new part has its own line.
- Then QA and security (phase 5); merging and pushing only on the owner's word.


### From: SDE (wave 9, W3) · To: SDE (W4)

- **Built:** ProductHeader, the shared photo dialog, the option helpers and the quantity field;
  notes in `decisions/sde/wave-9.md` (W3).
- **For Cart:** use `quantity-field.tsx` (`name` on the visible input). A React action resets the
  form: ProductHeader cancels the reset so React Aria keeps its values; Cart's quantities instead
  reset to the app's `lines` when they change, so decide which it needs.
- **Size:** `/site` 95.75 of 100 kB; Cart has 4.25 kB of room. Past 100 kB, the owner sets the line.
- **Next, W4:** Cart: lines and form, the timed post with a React action, Remove and focus, layout.


### From: SDE (wave 9, W2) · To: SDE (W3)

- **Built:** W2's interactive parts; notes in `decisions/sde/wave-9.md` (W2), including the touch
  trial and what the README needs in W5.
- **BeforeAfter** holds React Aria's pointerdown and touchstart for touches on the photos; keep both
  holds if it changes.
- **Size:** `/site` 87.36 kB; the owner set its line to 100 kB for the whole wave, so W3 and W4 need
  no new ask unless it passes 100.
- **check-dist** now counts any `useX(` call as a hook.
- **Next, W3:** ProductHeader: the shared photo dialog, option helpers, gallery, options and form
  (quantity `name` on the visible Input), result.


### From: SDE (wave 9, W0 and W1) · To: SDE (W2)

- **Built:** W1's server-safe parts and the spike; notes in `decisions/sde/wave-9.md`.
- **Quantity fields** post from the visible input (`name` on React Aria's `Input`, whole numbers, no
  grouping); use that in ProductHeader and Cart.
- **Next, W2:** RatingInput (own file), ScrollRow, BeforeAfter (with the touch trial, T0.2),
  Locations. `/site` is at 81.62 of 82 kB: W2 passes it, and the owner sets the new line after seeing
  the measured number.

### From: Engineering Manager + Senior Engineer (wave 9 planning) · To: SDE

- **Plan:** `decisions/engineering-manager/wave-9.md` (W0–W5, 29 tasks), approach per part in
  `decisions/senior-engineer/wave-9.md`. Spec, ADR-020 and design notes as listed below.
- **Start with W0 (the spike):** NumberField before hydration (T0.1), BeforeAfter's touch scroll
  (T0.2), the cart's timed post (T0.3), SiteHeader's `end` at 320px and first size readings (T0.4).
  Their results may switch T2.3, T3.4 and T4.1 to the spec's fallbacks.
- `/site`'s line (82 kB) is raised only after the owner sees the measured number.

### From: Architect + Staff Engineer (wave 9 design) · To: Engineering Manager + Senior Engineer (planning)

- **Spec approved** (owner, 2026-12-21): `specs/2026-12-21-wave-9-design.md`, branch `wave-9`.
- **ADR-020** (`adrs/020-wave-9-shop-parts-in-site-strings-and-forms.md`): all in `/site`; prices as
  the app's strings; forms to the app's action with fixed names; the cart auto-posts only with a
  React action; options never disabled; still states before the script; SiteHeader `end`; Gallery's
  dialog shared.
- **Design:** `decisions/architect/wave-9.md` (parts, geometry, data flow, failure modes),
  `decisions/staff-engineer/wave-9.md` (files, tests, stories, cross-cutting).
- **Size:** `/site` 79.17 kB on its 82 kB line; the app parts wave 9 needs add about 12.5 kB
  (esbuild); expected near 100 kB with wave 9's code. The owner sets the line after seeing it.
- Planning next: the spike first (NumberField before hydration, BeforeAfter's touch scroll, the
  cart's timed post, SiteHeader at 320px).

### From: Product Manager + Architect (wave 9 brainstorm) · To: the owner (spec review), then Strategy and Design

- **Wave 9 (shop and places)** spec for review: `specs/2026-12-21-wave-9-design.md`, branch `wave-9`.
  ProductGrid and ProductCard, ProductHeader, Cart, OrderSummary, CartLink (with a new `end` slot in
  SiteHeader), PriceList, Locations, Rating, RatingInput, ScrollRow, BeforeAfter, AppFrame's phone.
- Owner's answers are in the spec's section 2; the "proposed" rows wait for the review.
- After approval: ADR-020, `decisions/{cto,product-manager,architect,staff-engineer}/wave-9.md`,
  then planning. The spike comes first (NumberField before hydration, BeforeAfter's touch scrolling,
  the cart's timed post, SiteHeader at 320px).
- `main` is at `c917486` (the sweep's resize fix); Version PR #9 (0.5.0) still open, unpublished.

### From: Architect + SDE (dates split) · To: the owner, then DevOps


- **Wave 8 is on `main` and pushed** (`4216c1c`; CI and Release green). Version PR #9 now ships
  waves 7 and 8 as 0.5.0; not published.
- **The dates split** (ADR-019) is built on `dates-split` (`342ac73`, plus a state commit): the date
  fields in the main entry, Booking and EventCalendar in `/site`, no `/dates`. `npm run check`
  green; layouts unchanged. Notes: `decisions/architect/dates-split.md`, `decisions/sde/dates-split.md`.
- **Merged into `main`** on the owner's word (2026-12-21): `dates-split` (a fast-forward) and the
  `/site` case fix (`df689b2`, a merge commit), so Version PR #9 (0.5.0) ships waves 7 and 8, the
  date fields in the main entry and `/site` working on macOS and Windows.
- **Owner's word needed:** publishing (merging Version PR #9).
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.

### 2026-12-21: QA + Security (wave 8) → the owner

- **Wave 8 is verified** on branch `wave-8`: QA pass (`decisions/qa/wave-8.md`,
  `reviews/2026-12-21-wave-8-qa-report.md`), security pass with two findings fixed
  (`decisions/security/wave-8.md`, `reviews/2026-12-21-wave-8-security-review.md`). 560 tests,
  `npm run check` green, sizes within the owner's lines.
- **Owner's word needed:** merging `wave-8` into `main` (a fast-forward) and pushing; publishing.
- **Release order:** Version PR #9 (0.5.0, wave 7) is open. Merge `wave-8` before publishing #9 and
  the Release workflow folds both minor changesets into 0.5.0; publish #9 first and wave 8 becomes
  0.6.0.
- **Not covered by QA:** Safari and iOS, real touch, files dragged from the desktop, screen readers,
  right-to-left, a real upload endpoint.
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.


### 2026-12-20: Planning (EM + Senior Engineer, wave 8) → SDE

- **Build wave 8** on branch `wave-8` from `specs/2026-12-20-wave-8-design.md` (approved
  2026-12-20) and ADR-018.
- **Order:** `decisions/engineering-manager/wave-8.md` (W0 spikes, W1 input, W2 data, W3 overlays
  and layout, W4 adapter, W5 release prep); approach per task in
  `decisions/senior-engineer/wave-8.md`.
- **Spike answers go to** `decisions/sde/wave-8.md` before W1 starts.
- **Owner's words needed:** the `react-hook-form` dev install before W4; any size past about 210 kB;
  merge, push and publish.
- **Wave 7:** pushed; Version PR #9 (0.5.0) open, not published.
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.

### 2026-12-20: Design (Architect + Staff Engineer, wave 8) → Planning

- **Plan wave 8** from `specs/2026-12-20-wave-8-design.md` (approved 2026-12-20) and ADR-018.
- **Boundaries and data flow:** `decisions/architect/wave-8.md`; files, slots and cross-cutting
  rules: `decisions/staff-engineer/wave-8.md`.
- **Spikes first** (spec §8): long lists on the server, keyboard reordering and the press menu,
  Sheet at 320px, posting dropped files, first sizes.
- **Owner's words needed:** the `react-hook-form` dev install (a download) before batch 4; any size
  past about 210 kB; merge, push and publish.
- **Wave 7:** pushed; Version PR #9 (0.5.0) open, not published (owner: "Not now").
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.

### 2026-12-20: QA, Security, DevOps and SRE (wave 7) → the owner

- **Wave 7 is built and verified** on branch `wave-7`: QA pass (`decisions/qa/wave-7.md`), security
  pass with one finding fixed (`decisions/security/wave-7.md`), release and rollback in
  `decisions/devops/wave-7.md`, budgets and runbook lines in `decisions/sre/wave-7.md`. ADR-017
  is closed with a "built" update.
- **What changed for sites:** the new `@emilirgi/ui/dates` entry, the event parts in `/site`, the
  opt-in honeypot, EventList's `price` and `when`; nothing existing renamed or moved (README's dates
  section and the changeset say how to use them).
- **Pushed** on the owner's word: `main` is at `4f4b643` on GitHub; CI and Release green; Version
  PR #9 (0.4.0 → 0.5.0) is open.
- **Owner's word needed:** publish 0.5.0 by merging #9; Release then publishes with provenance and
  tags `v0.5.0`.
- **Separate:** Dependabot's PR #8 (dev dependencies) is open.
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.

### 2026-12-20: Planning (EM + Senior Engineer, wave 7) → SDE

- **Build wave 7** on branch `wave-7` from `specs/2026-12-20-wave-7-design.md` (approved
  2026-12-20) and ADR-017.
- **Order:** `decisions/engineering-manager/wave-7.md` (W0 spike, W1 date parts and the chore, W2
  site parts, W3 release prep); approach per task in `decisions/senior-engineer/wave-7.md`.
- **Spike answers go to** `decisions/sde/wave-7.md` before W1 starts.
- **Owner's words needed later:** merge and push; then publish 0.5.0 by merging the Version PR.
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.

### 2026-12-15: QA and DevOps (0.4.0 released) → the owner
- **Verdict:** pass after fixes. Read `decisions/qa/release-0-4-0.md`; results in
  `reviews/2026-12-15-qa-report.md`.
- **What changed:** the fixes are on branch `qa-release-0-4-0`, one commit per fix. First round:
  the two forms, the closed menus, narrow phones, the README, the swap files. Second round: large
  text and text spacing, the FAQ jump, the six design notes (stories, `CaseHeader` on phones, the
  header fade). The story sweep has four new guards.
- **Merged and pushed:** `qa-release-0-4-0` is on `main` (fast-forward, 2026-12-15), so Version
  PR #7 now holds six more changesets.
- **Released:** on the owner's word ("Do until published"), Version PR #7 was squash-merged as
  `3df9b81`. The Release run published `@emilirgi/ui@0.4.0` to npm with provenance (now `latest`)
  and made the `v0.4.0` tag and GitHub release; CI green. Rollback, if needed: `npm deprecate` the
  version and publish a patch (never unpublish).
- **Nothing known open from QA.**
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.


### 2026-12-14: DevOps and SRE (wave 6 ready) → the owner
**From:** DevOps and SRE (wave 6 ready) · **To:** the owner

- **Wave 6 is built, verified and documented** on branch `wave-6` (fast-forward of `origin/main`).
  Release path and rollback: `decisions/devops/wave-6.md`; budgets and runbook:
  `decisions/sre/wave-6.md`.
- **Waiting on the owner:** (1) merge `wave-6` into `main` and push, which updates Version PR #7;
  (2) separately, publish 0.4.0 by merging #7.
- **Follow-up on record:** FAQ (wave 5) counts an AnnouncementBar's height twice on a jump
  (`decisions/qa/wave-6.md`, Known).
- **Still open (owner):** delete the `NPM_TOKEN` secret and its npm token.
