# Status: @emilirgi/ui

**Phase:** Released: 0.6.0 on npm (latest, with provenance; Version PR emilirgi18/ui#16 squash-merged on the owner's word 2026-12-28, "Yes, merge it on main's CI" (its own CI run was held for approval; `main`'s CI on the same code passed), `2142d43`; tag `v0.6.0`): finding 4's prop docs, the agent skill and finding 6's Prose fix. Next: the site on 0.6.0, the install test on 0.6.0, then 1.0.0 once the owner's Safari, phone and VoiceOver checks pass. Dependabot's PR emilirgi18/ui#12 (15 dev tools, lockfile only) failed `part-roots.test` on the newer Vitest (a FileUpload story's `URL.createObjectURL`); the test stubs object URLs, pushed to the PR's branch on the owner's word (`b94adea`, "fix the test"). Before that: 0.5.1 on npm (latest, with provenance; PR #13 and Version PR #14 merged on the owner's word 2026-12-28: "merge it and publish 0.5.1", `d28f51d`; tag `v0.5.1`), the site on it (site `4b89881`, pushed on the owner's word: "push the site when it's done"). Finding 4 fixed on `fix-prop-docs` (`71ef0e6`, patch: a doc comment on every declared prop, kept so by `docs:check`; not pushed); a skill for coding agents on `agent-skill` from it (`768f691`, patch: `skill/SKILL.md` and the generated `skill/parts.md`, `skill:check`; not pushed); finding 6 fixed on `fix-prose-parts` from that (`9269ea3`, minor, breaking: Prose leaves parts alone, the owner's pick "Go with 1"). The three in PR emilirgi18/ui#15, merged into `main` by fast-forward (`d28f51d..9269ea3`) on the owner's word 2026-12-28 ("It passed now, merge it", CI green). The route to 1.0, the owner's pick ("0.6.0 first"): publish 0.6.0, move the site to it, rerun the install test, then 1.0.0 as the same code once the owner's Safari, phone and VoiceOver checks pass. Before that: 0.5.0 on npm (latest, with provenance; Version PR #9 merged on the owner's word 2026-12-25, `df9e32c`: "Ok then push to 0.5 first"; tag `v0.5.0`). Wave 15 (the docs site): S0 to S9 done, live at ui.irgi.eu; the package's findings fixed for 0.5.1 on `fix-site-findings` (not pushed). Before that: released 0.4.0 on npm. Wave 14 (dark ground, touch sizes, the recipes' gaps) and the radio and touch fix merged into `main` and pushed on the owner's word (2026-12-25: `c1ae5d9..0ba59bc`, then a fast-forward to `95b7f4c`); Version PR #9 then covers waves 7–14 and the fixes. Wave 13 (recipes) merged into `main` and pushed on the owner's word (2026-12-25, a fast-forward from `a90bfaa`); Version PR #9 then covers waves 7–13 and the fixes (wave 13 adds two patch changesets: the README's Recipes section and SignupForm's field on phones). Wave 12 (charts) merged into `main` and pushed on the owner's word (2026-12-24, a fast-forward from `a06f5e0`); Version PR #9 then covers waves 7–12 and the fixes. Wave 11 and the choices fix merged into `main` and pushed on the owner's word (2026-12-24); Version PR #9 then covers waves 7–11 and the fixes. Wave 10 merged into `main` and pushed on the owner's word (2026-12-22); Version PR #9 then covers waves 7–10. Waves 7 and 8 on `main` and pushed (`4216c1c`, CI and Release green); Version PR #9 (0.5.0) covers both, open; publishing waits on the owner's word. Wave 9 merged into `main` and pushed on the owner's word (2026-12-21; CI and Release green), then the typed-text fix; PR #9 then covers waves 7–9 and the fix. The dates split (ADR-019) and the `/site` case fix merged into `main` on the owner's word (2026-12-21), so 0.5.0 ships both
**Updated:** 2026-12-28

## Wave 15: the package's own website, /docs and /examples (2026-12-25)
**Phase:** 4 Building: S0 to S9 done (the site live at ui.irgi.eu, on the owner's Vercel: checked 2026-12-28, the S8 build answers); the 0.5.x fixes released as 0.5.1 (2026-12-28), and the site moved to it (site `4b89881`, pushed); finding 4's props documented on `fix-prop-docs` (`71ef0e6`, not pushed); finding 6 fixed on `fix-prose-parts` (`9269ea3`); all three merged into `main` (PR #15). 0.6.0 published (`2142d43`, tag `v0.6.0`); Dependabot's #12 merged (`64f752f`); the site on 0.6.0 found three fixes, PR #17 merged (`78e06f0`); 0.6.1 published (`00dce22`, tag `v0.6.1`); the site on 0.6.1 (`d639b7f`, pushed). The flaky Select focus test that failed `main`'s CI on `00dce22` fixed (PR #19, `4217d75`). The install test on 0.6.1 from npm passed (13 of 13; one README finding: Install didn't name `site.css`, fixed in PR #20, `1f0a709`; 0.6.2 published, `9a03b0b`, tag `v0.6.2`). WebKit in place of Safari on the owner's word (no Safari, no phone): every story 0 violations, the four parts 20 of 20 by keyboard and touch. Orca skipped on the owner's word. 1.0.0's changeset merged (PR #22, `cb87633`). **1.0.0 published** (Version PR #23, `0a5e10b`, tag `v1.0.0`); the site on 1.0.0 (`bcfbb37`, pushed); superseded: the owner's Safari, phone and VoiceOver checks, then 1.0.0. Spec approved (the owner: "Ok then push to 0.5 first, we
built everything from it"; examples: dashboard, shop, company site, accounts and booking; download
from npm approved): `specs/2026-12-25-docs-site-design.md`. ADR-027; notes `decisions/*/wave-15.md`.
The site is its own app in `~/Documents/ui-site` with its own git, on `@emilirgi/ui@0.5.1` from npm (0.5.0 until `4b89881`);
its branch `build` is pushed to the private repo `emilirgi18/ui-site` on the owner's word (2026-12-25), up to S4
(`6ba6836`); S5 (`a40ea5c`) pushed on the owner's word (2026-12-28: "Yes, push both"). S6 (`9634fdc`) pushed on the owner's
word (2026-12-28: "Yes, push both"). S7 (`d184265`) pushed on the owner's word
(2026-12-28: "Yes, push both"). S8 (`7578dd7`) pushed on the owner's word
(2026-12-28: "Yes, push both").
State branch `wave-15-docs-site` (pushed on the owner's word, 2026-12-25; carries wave 14's delivery notes).

| Batch | Tasks | State |
|---|---|---|
| 0–3 Spec, strategy, design, planning | spec, ADR-027, six notes; 0.5.0 published first | done |
| S0 Install and frame | README install timed (44 s; two README findings fixed on `fix-readme-install-example`, not pushed); layout, header, footer, home, docs layout | done (site `5342609`) |
| S1 Docs engine | examples with code, props from `.d.ts`, coverage test, search | done (site `bd1e29e`); findings 4 to 7 |
| S2 Main page and guides | the main page; getting started and guides | done (site `691db5a`); findings 8 and 9 |
| S3 App parts A | Foundations, Forms, Dates: 39 pages, 72 examples | done (site `ed4dcc6`); findings 10 and 11 |
| S4 App parts B | Navigation, Overlays, Feedback, Data, Accounts, Helpers: 60 pages, 79 examples, framed whole-page examples; every main-entry export documented | done (site `6ba6836`); findings 12 to 15 |
| S5 Site parts | every `/site` part: 80 pages in 13 groups, 94 examples (48 framed), 9 server functions | done (site `a40ea5c`, pushed 2026-12-28); findings 16 to 18 |
| S6 Parts | charts and the adapter: 28 pages, 50 examples; react-hook-form 7.94.0 installed on the owner's word (2026-12-28: "Yes, start S6"); every export of every entry on a page | done (site `9634fdc`, pushed 2026-12-28); findings 19 to 22 |
| S7 Examples | four apps under `/examples` (dashboard, shop, the recipes as a company site, accounts and booking), each with every file of its code; the main page's apps section | done (site `d184265`, pushed 2026-12-28); findings 23 to 26, finding 9 seen on four more forms |
| S8 Verification | checks, findings fixed in 0.5.x | done (site `7578dd7`, pushed 2026-12-28): 329 routes in five views, every link, scripts off, 110 claims, screenshots; the site's fixes in its own code; findings 27 to 30, fixed in 0.5.x on the owner's word |
| S9 Delivery | GitHub repo and Vercel, on the owner's word | done by the owner: live at ui.irgi.eu (2026-12-28: "I already have it on ui.irgi.eu"); 200 from Vercel, `/nope` gives the site's 404 |
| Fix wave (0.5.1) | the package's findings, on the owner's word (2026-12-28: "Now let's fix found bugs") | done on `fix-site-findings` (27 commits, 23 patch changesets; the scrolling DataTable's header and its narrow phone columns fixed after the owner found them; pushed, PR emilirgi18/ui#13 into `main`, on the owner's word, 2026-12-28: "Yes, push it"): every finding but 6 (the owner's call) and 4's prop sweep; `check:full` clean (1,089 tests, a11y 0 on 300 stories); tried packed in a copy of the site: 1,639 of 1,645 checks clean, no #418, the server helpers run on the server. The site's own fixes in site `160ce8e`, not pushed. Released 2026-12-28 on the owner's word: #13 merged, Version PR #14 (`d28f51d`), 0.5.1 on npm with provenance, tag `v0.5.1`; the site on 0.5.1 in `4b89881`, its 0.5.0 workarounds gone, 1,639 of 1,645 checks clean, 110 claims; pushed with `160ce8e`. Finding 4's prop sweep on `fix-prop-docs` (`71ef0e6`, patch, `docs:check`; the site's reader finds a doc on all 2,177 rows; not pushed) |

## Wave 14: dark ground, touch sizes, the recipes' gaps (2026-12-25)
**Phase:** 6 Delivered 2026-12-25: verified (QA pass `reviews/2026-12-25-wave-14-qa-report.md`,
security pass `reviews/2026-12-25-wave-14-security-review.md`), **merged into `main` and pushed** on
the owner's word ("Yes, push both"; a fast-forward from `0ba59bc` to `95b7f4c`). Ships in 0.5.0
when the owner publishes Version PR #9. Spec approved (the owner: "Point number 2, 3 4. We can do it now?", the quiet surface
step, all four gap groups): `specs/2026-12-25-wave-14-design.md`, branch `wave-14` from `main` at
`0ba59bc`. ADR-025, ADR-026; notes `decisions/*/wave-14.md`. The radio and touch fix was pushed
first, on the same word (`c1ae5d9..0ba59bc`).

| Batch | Tasks | State |
|---|---|---|
| 1–3 Strategy, design, planning | spec, ADR-025, ADR-026, six notes | done (`616d47d`) |
| D Dark | tokens, contrast, chart validator | done (`fb4c4a2`) |
| T Touch | probe, `touch-target`, `pointer-coarse:` sizes | done (`6b62502`) |
| F Forms | FileUpload, Slider `name`, ContactForm `encType` | done (`01a7216`) |
| C Content | Pagination, PeopleRow, LogoRow, `titleLevel` 2, PageTop | done (`72faff2`) |
| R Recipes | recipes, README, changesets | done (`bb9c228`) |
| V Verification | `npm run check` (1076 tests), a11y 300×2, touch and taps, geometry, no-script posts, Shift+Tab; the header scroll fix (`361ed19`, patch) and the README's plain links (`896286e`) | done |

Release: five changesets (four minor, one patch) join Version PR #9 once merged and pushed; 0.5.0
then covers waves 7–14. Size: `/site` 108.89 of 109 kB, app set 243.56 of 244 kB.

## Wave 13: recipes (2026-12-25)
**Phase:** 6 Delivered 2026-12-25: verified (QA pass `reviews/2026-12-25-wave-13-qa-report.md`,
security pass after one fix `reviews/2026-12-25-wave-13-security-review.md`), **merged into `main`
and pushed** on the owner's word ("Yes"; a fast-forward from `a90bfaa`). The recipes stay in the
repository; SignupForm's fix and the README ship in 0.5.0 when the owner publishes Version PR #9. Spec approved ("Spec is go", 2026-12-25,
with unslop's craft pass): `specs/2026-12-25-wave-13-design.md`, branch `wave-13` from `main` at
`a90bfaa`. The owner chose all 17 pages in batches, typed files in `recipes/` linked from the README
(not shipped), local code for gaps (listed), one invented software company (Fernlow), plain React
pages with Next.js notes. ADR-024; notes `decisions/*/wave-13.md`. Merging and pushing wait on the
owner's word.

| Batch | Tasks | State |
|---|---|---|
| 1–3 Strategy, design, planning | CTO, product, architect, staff, EM and senior notes; ADR-024 | done (`4bb2df7`) |
| R0 Frame | aliases, `company.ts`, `shell.tsx`, the recipes test | done (`7a1192f`) |
| R1 Everyday pages | about, services, coming soon, thank you, error 500, maintenance | done (`7a1192f`) |
| R2 Content and directories | search results, author, sitemap, accessibility, press, trust, integrations | done |
| R3 Pages with wiring | job, job application (multipart, no-script CV), pricing calculator, quotes | done |
| R4 README and checks | README Recipes section, changesets; SignupForm's field on phones fixed (patch); `npm run check` pass (1032 tests); a11y 295×2 clean; geometry against `main` changed only where SignupForm is; no-script posts in Chromium and Firefox | done (`decisions/sde/wave-13.md`) |
| 5 Verification | QA and security | done: 1047 tests; the search page number kept to a real page (Low); README server checks for the CV and honeypot; nothing open |

## Fix: radio tab stop and touch buttons (2026-12-25)
**Phase:** built and checked on branch `fix-radio-tab-and-touch` (from `main` at `a90bfaa`), on the
owner's "Yes" to fixing wave 12's two leftovers before the recipes wave; not merged. Before the
script, Tab enters a radio group on the radio picked now; SearchField's Clear and ComboBox's open
button are 44px on a touch screen. 966 tests; a11y 275×2 clean; geometry against `main` identical
(the live chart's clock aside); app set 243.29 of 244 kB. Notes: `decisions/sde/fix-radio-tab-and-touch.md`.
Found on the way, left open: controls under 44px on touch elsewhere in the library (on `main` too).

## Wave 12: charts (2026-12-24)
**Phase:** 6 Delivered 2026-12-24: verified (QA pass `reviews/2026-12-24-wave-12-qa-report.md`, security pass after one fix `reviews/2026-12-24-wave-12-security-review.md`), **merged into `main` and pushed** on the owner's word ("Yes, merge and push"; a fast-forward from `a06f5e0`). Ships in 0.5.0 with waves 7–11 when the owner publishes Version PR #9. The owner chose every extra group, pie and donut, our own SVG, live
and very large data, a core with layers, one wave in batches, and `index` in place of two y-axes;
spec approved ("Spec is a go", 2026-12-24): `specs/2026-12-24-wave-12-design.md`, branch `wave-12`
from `main` at `a06f5e0`. Notes: `decisions/*/wave-12.md`. The owner is asked before `/charts`
passes 60 kB, and for merging and pushing.

| Batch | Tasks | State |
|---|---|---|
| 1 Strategy | CTO and product notes | done |
| 2 Design | ADR-023, architect and staff engineer notes | done |
| 3 Planning | Engineering manager and senior engineer notes | done |
| W0 Spike | T0.1–T0.5 colours, geometry, time ticks, keys, canvas | done (`decisions/sde/wave-12.md`) |
| W1 Core | T1.1–T1.6 core, frame, BarChart, LineChart, Sparkline | done: 890 tests; a11y 246×2 clean; `/charts` 19.6 kB (line 60) |
| W2 Bars, lines, areas | T2.1–T2.4 | done: 900 tests; a11y 256×2 clean; `/charts` 23.7 kB (line 60) |
| W3 Parts and spread | T3.1–T3.4 | done: 928 tests; a11y 265×2 clean; `/charts` 31.3 kB (line 60) |
| W4 Grids and flows | T4.1–T4.4 | done: 943 tests; a11y 272×2 clean; `/charts` 34.9 kB (line 60) |
| W5 Live and large | T5.1–T5.3 | done: 957 tests; a11y 275×2 clean; `/charts` 36.9 kB (line 60); 50,000 points: a new width about 45 ms, a pointer move one frame |
| W6 Release prep | T6.1–T6.2 | done: README Charts section, minor changeset, ADR-023 built update; 958 tests; a11y 275×2 clean; geometry against `main` identical (702 views at 100% and 200%); no-script and hydration under a strict CSP in Chromium and Firefox |
| 5 Verification | QA and security | done: QA pass; security pass after one fix (colour slots, `1729026`); 958 tests; nothing open in the wave |

## Wave 11: accounts and onboarding (2026-12-23)
**Phase:** 6 Delivered 2026-12-24: verified (QA pass `reviews/2026-12-23-wave-11-qa-report.md`, security pass `reviews/2026-12-23-wave-11-security-review.md`), the choices fix after it, **merged into `main` and pushed** on the owner's word ("Yes, merge and push"; a fast-forward from `fa73f06`). Ships in 0.5.0 with waves 7–10 when the owner publishes Version PR #9. The owner asked for the whole wave
in one go ("W11 do it the whole W"); spec approved ("Spec is a go", 2026-12-23):
`specs/2026-12-23-wave-11-design.md`, branch `wave-11` from `main` at `fa73f06`. ADR-022. Notes:
`decisions/*/wave-11.md`.

| Batch | Tasks | State |
|---|---|---|
| W0 Spike | the code field's CSS boxes; `pattern` with the `v` flag; the CSS interval switch; the app set's size | done: boxes aligned within 0.1px in Chromium and Firefox at 100% and 200% (capped to the column at 320px); 13 words escaped for `pattern`; the interval switch works with no script; no new React Aria parts |
| W1 Fields and frame | ISO dates to `lib`, the `account` layer, PasswordField, OneTimeCode, Honeypot's move, AuthLayout | done: 766 tests; a11y 217×2 clean; boxes aligned in Chromium and Firefox; app set 235.95 kB (line 237) |
| W2 Sign-in forms | form parts, SignInForm and providers, SignUpForm, ForgotPasswordForm, ResetPasswordForm, VerifyCodeForm | done: 782 tests; a11y 225×2 clean; native checkboxes (no inline style); app set 237.3 kB (line 238) |
| W3 Onboarding and security | OnboardingChecklist, PasswordChangeForm, SessionList, RecoveryCodes, AvatarField, ConfirmDelete | done: 797 tests; a11y 229×2 clean; app set 239.88 kB (line 240) |
| W4 Billing and team | PlanCard, PaymentMethod, InvoiceList, PlanPicker, UsageMeters, MemberList, InviteForm, InviteList | done: 814 tests; a11y 234×2 clean; three narrow-screen fixes and the price switch's layer fix; app set 242.62 kB (line 243) |
| W5 Release prep | README, ADR-022 update, changeset, size lines, checks, geometry, sweeps | done: README "Accounts and onboarding", ADR-022 built update, minor changeset; no-script posts in Chromium and Firefox; hydration harness (MemberList's Save fixed); 44px touch targets and focus rings; geometry unchanged at 100% and 200% (clock lines aside); `check:full` 815 tests, a11y 234×2 clean; app set 242.79 kB (line 243) |
| 5 Verification | QA and security | done: QA pass, security pass, no findings open |
| Fix: choices before the script | Checkbox, CheckboxGroup, Switch, RadioGroup, TimeSlots (the owner's "Fix the checkbox") | done: kept across hydration and drawn from the native input before it; 831 tests; a11y 234×2 clean; geometry unchanged; patch changeset (`decisions/sde/fix-choices-before-script.md`) |

## Wave 10: docs, help and updates (2026-12-21)
**Phase:** 6 Delivered 2026-12-22: verified (QA and security pass, review fixes `581cd45`), **merged into `main` and pushed** on the owner's word ("Yes, merge and push"; a fast-forward from `eb416b3`). Ships in 0.5.0 with waves 7–9 when the owner publishes Version PR #9. ADR-021: search dialog on `/site`'s own dialog, `data-theme="system"`. Spec approved by the owner (2026-12-21, "Spec is
a go"): `specs/2026-12-21-wave-10-design.md`, branch `wave-10` from `main` at `eb416b3`. Notes:
`decisions/*/wave-10.md`.

| Batch | Tasks | State |
|---|---|---|
| W0 Spike | `data-theme="system"` against every story; the search dialog and its size; LanguageSwitch in the 320px header | done: `system` built (188 stories identical to dark and light), 654 tests; dialog adds 0 kB; SiteHeader gets `menuEnd` (two `end` items crowd 390 at 200%) |
| W1 Server-safe | Callout and Markdown alerts, PostPager, Changelog, StatusBoard, HelpHome, structured data, share links | done: 684 tests; a11y 197×2 clean; geometry unchanged (564 views, 100% and 200%); `/site` 100.94 kB, line 101 kB |
| W2 Docs | DocsLayout, CodeBlock | done: 696 tests; a11y 199×2 clean; geometry unchanged; `/site` 102.13 kB, line 103 kB |
| W3 Search | SiteSearch, SearchResults, the dialog, SearchTrigger | done: 719 tests; a11y 202×2 clean, the open dialog clean in both themes; geometry unchanged (the clock-driven Places line aside); keys checked in Chromium and Firefox; `/site` 105.67 kB, line 106 kB |
| W4 Settings and sharing | ThemeSwitch, LanguageSwitch, CookieSettings, Share, Helpful, TagFilter in place | done: 745 tests; a11y 210×2 clean (one wrap fixed); geometry unchanged (clock-driven lines aside); menus, theme, switches and in-place filtering driven in Chromium, the menu in Firefox; `/site` 108.22 kB, line 109 kB |
| W5 Release prep | server render, README, changeset, size lines, geometry, sweeps | done: README sections (docs, help and updates; theme, languages and cookies; dark mode, brand, CSP), minor changeset, ADR-021 built update, 8 new size lines; gates: no-script posts in Chromium and Firefox, System follows the device, 44px touch targets (CookieBar's link fixed; SearchField's Clear noted), focus rings; 745 tests, a11y 210×2 clean, geometry unchanged at 100% and 200% (clock lines aside) |
| 5 Verification | QA (hydration harness with the script held back, no-script posts in Chromium and Firefox, React actions, touch, keyboard, 320 at 200% text) and security | done: pass; 3 bugs fixed (SearchTrigger focus across hydration, TagFilter tags on other sites, CookieBar's buttons at 320 with 200% text), README hardened (ThemeSwitch `defaultValue`, CookieSettings after a React action); 751 tests, a11y 210×2 clean, geometry unchanged; `/site` 108.13/109 kB. Open: SearchField's Clear 36px on touch (since wave 1) |

## Fix: text typed before the script (2026-12-21)
Wave 9's QA found that ContactForm, SignupForm and Booking lost text typed while the page's script
loaded (released in 0.4.0). Fixed on branch `fix-typed-before-script` (from `main` at `be516ff`),
patch changeset. The text, search, number and colour fields and the React Hook Form adapter now
keep it. Limits are in the README: a TextArea that starts with text (React writes it back), and
NumberField and ColorField post their starting value until the script runs. 652 tests, a11y clean,
geometry unchanged, a Chromium race passed. Notes: `decisions/sde/fix-typed-before-script.md`.
Merged into `main` and pushed on the owner's word ("Yes, merge and push", 2026-12-21; a fast-forward from `be516ff`). Ships in 0.5.0 with waves 7–9 when the owner publishes Version PR #9.

## Wave 9: shop and places (2026-12-21)
**Phase:** 6 Delivered 2026-12-21: verified (QA and security pass, review fixes `b08ca99`), **merged into `main` and pushed** on the owner's word ("Yes, merge and push"; a fast-forward from `c917486`). Ships in 0.5.0 with waves 7 and 8 when the owner publishes Version PR #9. Spec approved by the owner (2026-12-21): `specs/2026-12-21-wave-9-design.md`,
branch `wave-9` from `main` at `c917486`. ADR-020 accepted. Notes: `decisions/*/wave-9.md`.

| Batch | Tasks | State |
|---|---|---|
| W0 Spike | NumberField before hydration (fix: name on the visible input); the cart's timed post (works); SiteHeader at 320 (brand wraps; 320 with 200% text a known limit); BeforeAfter's touch moved to T2.3 | done |
| W1 Server-safe | prices, Rating, ProductCard and ProductGrid, PriceList, OrderSummary, CartLink and `end`, AppFrame's phone | done: 588 tests, a11y 178 × 2 clean, geometry unchanged; `/site` 81.62/82 kB |
| W2 Interactive | RatingInput, ScrollRow, BeforeAfter (touch trial: page scrolls, sideways drag and tap move it), Locations; check-dist counts any `useX(` call | done: 608 tests, a11y 183 × 2 clean, geometry unchanged; `/site` 87.36 kB, line 100 kB for the wave (owner) |
| W3 ProductHeader | the shared dialog, option helpers, gallery, options and form, result | done: 623 tests, a11y 185 × 2 clean, geometry unchanged; `/site` 95.75/100 kB |
| W4 Cart | lines and form, the timed post, Remove and focus, layout | done: 634 tests, a11y 188 × 2 clean, geometry unchanged; `/site` 96.61/100 kB |
| W5 Release prep | server render, README, changeset, size lines, geometry, sweeps | done: README "Shop and places", ADR-020 built update, minor changeset; 634 tests; geometry at 100% and 200% text unchanged |
| 5 Verification | QA (hydration harness, no-script posts in Chromium and Firefox, 320 at 200% text) and security | done: pass; 7 bugs and 1 security finding fixed; 646 tests, a11y 188 × 2 clean, geometry against `main` unchanged; `/site` 97.2/100 kB. Open, separate: ContactForm and SignupForm lose text typed before the script (0.4.0) |

## Fix: the story sweep's resize checks (2026-12-21)
CI failed on `main` at `9515ad6` in the accessibility sweep: its 320px guard read the Toolbar More
menu story as sideways. The same story passed CI on `4216c1c` with no change between: a timing race.
The guard checked one frame after resizing, before the toolbar's ResizeObserver and React update had
folded it (a resize-then-one-frame check sees it unfolded 5 times in 8; settled, 0). Loaded at 320px
it never overflows. Fix on branch `fix-a11y-settle`: the sweep waits two frames and 50 ms after each
resize (320px, and 390 and 1440 with 200% text); full sweep 170 × 2, 0 violations. Merged into `main` and pushed on the
owner's word (`9515ad6..c917486`, a fast-forward).

## Fix: `/site` broken on macOS and Windows (2026-12-21)
`dist/site/Hours.js` and `dist/site/hours.js` are one file on file systems that ignore case, so
`@emilirgi/ui/site` failed to load there (0.4.0 has it). Fixed on branch
`claude/awesome-poincare-ba771c`, merged into `main` on the owner's word (2026-12-21): the helpers moved to `site/opening-hours.ts` (no public name
changes), check-dist and a test now fail on any case clash, patch changeset
`site-installs-on-macos-and-windows.md`; `npm run check` green. It ships in 0.5.0. Notes: `decisions/sde/fix-site-case-clash.md`.

## Roadmap after 0.4.0 (2026-12-20)
Waves 7–11 and a charts wave, with the set-aside items placed or kept out:
`decisions/product-manager/roadmap.md`.

## Dates split (ADR-019)
**Phase:** built and checked 2026-12-21 on branch `dates-split` (from `main` at `4216c1c`; commit
`342ac73`); **merged into `main` on the owner's word** ("Yes, merge and push", 2026-12-21), with the
case fix, before Version PR #9, so `/dates` never ships. The owner asked to merge the dates into the main package and
chose the split, and raised the app set line to 236 kB and `/site` to 82 kB.

- The date fields (DateField, TimeField, DatePicker, DateRangePicker, Calendar, RangeCalendar,
  TimeSlots) export from the main entry; Booking and EventCalendar from `/site`; no `/dates` entry.
- `npm run check` green (560 tests); app set 233.84 of 236, `/site` 79.17 of 82; story layouts
  identical to `4f4b643` (471 views). Notes: `decisions/architect/dates-split.md`,
  `decisions/sde/dates-split.md`.
- **The case fix** (a separate session) merged beside it: see "Fix: `/site` broken on macOS and
  Windows" above.

## Wave 8: app data and input
**Phase:** 6 Delivered 2026-12-21: **merged and pushed** on the owner's word ("Yes, merge and
push"): `main` fast-forwarded to `wave-8` (`4f4b643..4216c1c`); CI and Release green; Release
updated Version PR #9, which now ships waves 7 and 8 as 0.5.0. **Not published.** Spec
approved; ADR-018 (closed with a "built" update); role notes `decisions/*/wave-8.md`. Branch
`wave-8` (from `wave-7`; it contains `origin/main`, so merging is a fast-forward).
- **Built:** FileUpload, TagInput, ColorField, Wizard, ProgressList (W1); ListView, Tree,
  DataTable, `reorderItems`, `moveTreeItems` (W2); HoverCard, Sheet, Toolbar's More menu with
  `ToolbarAction`, AppShell's inspector with `InspectorButton` (W3); the `@emilirgi/ui/react-hook-form`
  adapter, react-hook-form an optional peer (W4); README, ADR-018, a minor changeset (W5).
- **QA:** pass (`decisions/qa/wave-8.md`, `reviews/2026-12-21-wave-8-qa-report.md`). 560 tests (118
  new; existing tests only gained lines); `npm run check` green; geometry against `main`
  (`4f4b643`) identical over 471 views; Chromium and Firefox sweeps of the 13 new stories clean;
  170 stories × light and dark, 0 axe violations; 1,000 rows keep at most 18 in the page.
- **Security:** pass, two findings fixed (row-link test, the inspector width;
  `reviews/2026-12-21-wave-8-security-review.md`).
- **Sizes:** app set 197.52 of 200 (inside the owner's 210); app frame 71.15 of 74 (owner); every
  new part within its own line; the adapter 112.91 of 116.
- **Owner's answers:** every part in the main entry, its line raised to the measured size, at most
  about 210 kB; a React Hook Form adapter entry with an optional peer; TagInput on stable parts;
  DataTable sorts and filters in memory or leaves it to the app; image previews and loading more
  rows in this wave; the react-hook-form download; the app frame line at 74 kB.
- **Release note:** Version PR #9 (0.5.0, wave 7) is still open. Merging `wave-8` into `main` first
  folds both changesets into that one release (0.5.0); publishing #9 first makes wave 8 its own
  0.6.0.

## Wave 7: dates and booking
**Phase:** 6 Delivery ready (2026-12-20). Spec approved; ADR-017 (closed with a "built" update);
role notes `decisions/*/wave-7.md`. **Merged and pushed** on the owner's word ("Yes, push it",
2026-12-20): `main` fast-forwarded to `wave-7` and pushed (`3df9b81..4f4b643`); CI and Release green
on `4f4b643`; Release opened Version PR #9 (0.4.0 → 0.5.0). **Not published:** merging #9 waits on
the owner's word.

- **Built:** the `/dates` entry (DateField, TimeField, DatePicker, DateRangePicker, Calendar,
  RangeCalendar, TimeSlots, EventCalendar, Booking) and in `/site` EventHeader, AddToCalendar with
  `toIcs`, Schedule, ZoneNote and an opt-in Honeypot; EventList's `price` and `when`; Checkbox,
  Radio and Switch off React Aria's deprecated parts. The owner's mid-wave request: a year menu that
  spans the allowed dates, and pickers that open on the chosen date.
- **QA:** pass (`decisions/qa/wave-7.md`, `reviews/2026-12-20-wave-7-qa-report.md`). 442 tests (118
  new); `npm run check` green; Chromium and Firefox sweeps of the new stories; geometry against
  `main` unchanged but for three new wrapper boxes.
- **Security:** pass, one finding fixed (`toIcs` line breaks; `reviews/2026-12-20-wave-7-security-review.md`).
- **Sizes (owner's lines):** `/dates` 84.47 of 90, DatePicker alone 72.91 of 75, Booking alone
  50.00 of 52, `/site` 56.14 of 58, app set 133.42 of 150.
- **Release:** changeset `wave-7-dates-and-booking.md` (minor): 0.4.0 → 0.5.0.
- **Open (owner):** publish 0.5.0 by merging Version PR #9. Dependabot's PR #8 (dev dependencies) is open and separate. Delete the `NPM_TOKEN` secret and
  its npm token.

## Release QA before 0.4.0 (2026-12-15)
**Verdict:** Pass after fixes (`decisions/qa/release-0-4-0.md`, `reviews/2026-12-15-qa-report.md`).
Branch `qa-release-0-4-0`, merged into `main` (fast-forward) and pushed 2026-12-15; Version PR #7 picks up its six changesets.

- **Blocking bug, fixed:** after a failed send, ContactForm and SignupForm refused every later send
  until a reload.
- **Also fixed:** closed NavMenu panels drew their box; NumberField, Quote and Pricing ran past a
  320px phone's edge; the README's first example failed `next build`. Second round: sections,
  closings and heroes now grow with 200% text and wider spacing instead of spilling; SegmentedControl,
  Tabs and DropdownMenu fit a phone at 200% text; FAQ's jump no longer counts the bar twice.
- **Design notes:** all six done (real stand-in photographs in the stories, the article's middle
  column, case chapters, case results on phones, a softer header fade, team links).
- **New browser guards in CI's story sweep:** `hidden-drawn`, `sideways-320`, `sideways-text-200`,
  `spill-text-200`.
- **Released:** 0.4.0 is on npm as `latest` (2026-12-15), with provenance. Version PR #7 was
  squash-merged as `3df9b81`; the Release run published it and made the `v0.4.0` tag and GitHub
  release. CI green on that commit.
- **Open:** nothing from QA.

## Waves 4–6 (ship together in 0.4.0): site-side variants
Owner's choice 2026-12-14: twelve site groups in three waves, each with its own spec, build and
checks, released once as 0.4.0 after wave 6.

### Wave 6: blog and articles, legal and help, portfolio and cases, events and jobs
**Phase:** Built, verified, merged into `main` and pushed (2026-12-14, `86f2c06`; CI and Release green; Version PR #7 then held waves 4–6 as 0.4.0). **Published as 0.4.0 on 2026-12-15** (#7 merged as `3df9b81`).

| Phase | State |
|---|---|
| 0 Brainstorming | Owner's answers 2026-12-14: a `Prose` wrapper; "On this page" marks where you are; the cookie bar with Accept and Reject; the tag filter as links to filtered pages. Design approved; spec approved 2026-12-14 |
| 1 Strategy (CTO, PM) | Done: new parts on what the package has, no new dependencies; only `OnThisPage` runs script; the package stores nothing |
| 2 Design (Architect, Staff, ADR) | Done: ADR-016 (the cookie bar as a form, `Prose` with `:where()`, the section marking, event dates) |
| 3 Planning (EM, Senior) | Done: W0–W5, 17 tasks (decisions/engineering-manager/wave-6.md) |
| 4 Implementation | Done: W0–W5 (decisions/sde/wave-6.md); 320 tests; `/site` 52.87 of 55 kB (raised from 52 by the owner) |
| 5 Verification (QA, Security) | Done: QA pass (7 bugs fixed in the batches), security pass, one finding fixed (reviews/2026-12-14-wave-6-*) |
| 6 Delivery (DevOps, SRE) | Done: no pipeline change; release path and rollback in devops/wave-6.md; budgets and runbook in sre/wave-6.md |

| Batch | State |
|---|---|
| W0 Spike | Done: a scroll listener marks; a press holds until its jump lands; two renders for the fold; the bar 77–149px, room 6rem/10rem |
| W1 Blog and articles | Done: dates helper, PostList, ArticleHeader, Prose; 17 tests |
| W2 Legal and help | Done: OnThisPage, CookieBar exported; 8 tests; `/site` 51.48 of 52 kB |
| W3 Portfolio and cases | Done: ProjectGrid, TagFilter, CaseHeader; 7 tests; `/site` limit raised to 55 kB (owner) |
| W4 Events and jobs | Done: EventList, OpenRoles; 9 tests; `/site` 52.87 of 55 kB |
| W5 Release prep | Done: server render (4), README, size lines, changeset, ring sweep (106 stops), axe fix (`titleLevel` 2), `check:full` green, geometry vs `main` identical |

### Wave 5: pricing and FAQ, contact and 404, logos, people and gallery
**Phase:** Built, verified, merged into `main` and pushed (2026-12-14, `6117220`; CI and Release green, Version PR #7 holds it). Ships in 0.4.0 after wave 6.

| Phase | State |
|---|---|
| 0 Brainstorming | Done: the price switch in Pricing, CSS only; the gallery's photo opens in a dialog with previous and next; bios on the card; contact details with a form. Spec approved 2026-12-14 |
| 1 Strategy (CTO, PM) | Done: variants and new parts on what the package has, no new dependencies; the package sends and stores nothing |
| 2 Design (Architect, Staff, ADR) | Done: ADR-015 (the price switch in CSS, the link-first gallery, ContactForm's answer contract) |
| 3 Planning (EM, Senior) | Done: W0–W4, 14 tasks (decisions/engineering-manager/wave-5.md) |
| 4 Implementation | Done: W0–W4 (decisions/sde/wave-5.md); 274 tests; `/site` 49.48 of 52 kB |
| 5 Verification (QA, Security) | Done: QA pass (7 bugs fixed in the batches), security pass, no findings (reviews/2026-12-14-wave-5-*) |
| 6 Delivery (DevOps, SRE) | Done: no pipeline change; release path and rollback in devops/wave-5.md; budgets and runbook in sre/wave-5.md |

| Batch | State |
|---|---|
| W0 Spike | Done: the switch survives hydration; React Aria restores focus to the last shown tile through a function |
| W1 Pricing and FAQ | Done: the switch, one plan, FAQ columns and aside; 8 tests |
| W2 Contact and 404 | Done: ContactDetails, ContactForm, NotFound, the newsletter band; 6 tests |
| W3 Logos, people and gallery | Done: LogoRow wall, Person.bio, Gallery; 6 tests; `/site` limit raised to 52 kB (owner, 2026-12-14) |
| W4 Release prep | Done: server render, README, changeset; `check:full` green (274 tests, axe 124 × 2: 0); geometry same as `main`; rings |

### Wave 4: heroes, header, feature sections, quotes, closing and footer
**Phase:** Built, verified, merged into `main` and pushed (2026-12-14); ships in 0.4.0 after wave 6. The
0.4.0 Version PR (#7) stays open.

| Phase | State |
|---|---|
| 0 Brainstorming | Done: twelve groups in three waves, one 0.4.0; the header turns solid on scroll; spec approved 2026-12-14 |
| 1 Strategy (CTO, PM) | Done: variants of our own site parts, no new dependencies; every new behaviour behind a prop |
| 2 Design (Architect, Staff, ADR) | Done: ADR-014 (the brand ground scope, the see-through header in CSS, `--announce`, hero markers) |
| 3 Planning (EM, Senior) | Done: W0–W6, 21 tasks (decisions/engineering-manager/wave-4.md) |
| 4 Implementation | Done: W0–W6 on `wave-4` (33 new tests, 250 in all); check:full green |
| 5 Verification (QA, Security) | Done: pass; 11 bugs found and fixed; geometry same as 0.3.0; no security findings |
| 6 Delivery (DevOps, SRE) | Notes written: merge and push on the owner's word; the 0.4.0 Version PR stays open until wave 6 |

| Batch | State |
|---|---|
| W0 Setup and spike | Done: tokens, brand scope, contrast pairs; the header's switch works in CSS (fade moved onto the header) |
| W1 SignupForm, VideoFrame | Done: 7 tests; checked in Chromium |
| W2 Heroes | Done: SplitHero, CentredHero, PhotoHero centred; 3 tests; measured at four sizes |
| W3 Header | Done: `over`, AnnouncementBar with `--announce`, menu cards; 4 tests |
| W4 Features and quotes | Done: list, rows, figures, centred head, joined steps, pull and logo quotes, QuoteRow; 8 tests |
| W5 Closing and footer | Done: brand ground, photo, aside, ActionBand, minimal footer; 7 tests |
| W6 Release prep | Done: server render, README, budgets, changeset; a11y 0 violations; geometry same as 0.3.0; rings |

## Wave 3 (ships in 0.3.0): app-side variants (cards, side menu, page header, settings)
**Phase:** Released in 0.3.0 (2026-12-13).

| Phase | State |
|---|---|
| 0 Brainstorming | Done: owner chose variants over charts, the app side first, all four groups, a button to collapse the menu; spec approved 2026-12-13 |
| 1 Strategy (CTO, PM) | Done: variants of our own parts, no new dependencies; every new behaviour behind a prop |
| 2 Design (Architect, Staff, ADR) | Done: ADR-013 (looks as props, layouts as parts; the strip in CSS; edge navigation → Tooltip) |
| 3 Planning (EM, Senior) | Done: W0–W5, 17 tasks (decisions/engineering-manager/wave-3.md) |
| 4 Implementation | Done: W0–W5 on `wave-3` (36 new tests, 217 in all) |
| 5 Verification (QA, Security) | Done: pass; 8 bugs found and fixed; security pass, no findings |
| 6 Delivery (DevOps, SRE) | Done: shipped in 0.3.0 (#6, run 49136747653, tag `v0.3.0`), provenance attached; budgets and runbook in sre/wave-3.md |

| Task | State |
|---|---|
| W0 Lint edge, spike | Done: one anchored tooltip for the strip (React Aria 1.23's standalone Tooltip needs its state context) |
| W1 Cards | Done: looks, CardHeader, CardFooter, StatCard, ProfileCard, SettingsCard, ListCard |
| W2 Tabs, Table, EmptyState looks | Done: Tabs pills, Table compact, EmptyState sizes |
| W3 Side menu | Done: AppShell collapsible and inset, SideNav strip, slots, one anchored tooltip; 12 tests |
| W4 PageHeader, SettingsSection, SaveBar | Done: 7 tests; SaveBar above BottomNav checked at 375 |
| W5 Release prep | Done: server render, README, budgets, changeset; `check:full` green; geometry against `main` unchanged |

## Wave 2 (ships in 0.2.0): phone bars, page blocks, form inputs, app tools
**Phase:** Released. Merged to `main` and published to npm as **0.2.0** on 2026-12-12 by the Release workflow through trusted publishing, with provenance (run 48977525293, tag `v0.2.0`).

| Phase | State |
|---|---|
| 0 Brainstorming | Done: owner chose all 27 parts (the 14 proposed, BottomNav, 12 page blocks from wave 3); spec approved 2026-12-12 |
| 1 Strategy (CTO, PM) | Done: build on React Aria 1.23, no new dependencies; owner chose to build ahead of a project (risk accepted) |
| 2 Design (Architect, Staff, ADR) | Done: ADR-012 (homes, blocks inside Section, palette shortcut, Hours clock; import rule becomes lint) |
| 3 Planning (EM, Senior) | Done: W0–W7, 24 tasks (decisions/engineering-manager/wave-2.md) |
| 4 Implementation | Done: W0–W7; `check:full` green (181 tests, 74 stories × 2 themes, 0 axe violations) |
| 5 Verification (QA, Security) | Done: QA pass (12 bugs found and fixed, 2 of them in v1: invisible focus rings, the CSP list); security pass after one fix (Quote `cite`) |
| 6 Delivery (DevOps, SRE) | Done: no pipeline change; one 0.2.0 bump; first release through trusted publishing; three new budgets; runbook entries |

| Task | State |
|---|---|
| W0 Lint rule, spike | Done: lint enforces the layer rule; spike answers in sde/wave-2.md |
| W1 Kbd, ToggleButton, Toolbar | Done |
| W2 ComboBox, NumberField, Slider, RangeSlider, SegmentedControl | Done |
| W3 Stat, Meter, TagGroup, TableFooter | Done; plus a fix: focus rings were invisible package-wide (Tailwind v4 `outline-none`) |
| W4 CommandPalette | Done |
| W5 BottomNav, ActionBar | Done |
| W6 The 12 page blocks | Done; `npm run check` green (175 tests; check-dist 41 client / 55 server-safe) |
| W7 Release prep | Done: server render of every new part (confirmed v1's CSP gap, fixed Quote's `cite`), README, three size lines, minor changeset; check:full fixes (disabled Slider contrast, palette story); palette shortcut on non-Latin layouts |

## Wave 1 (ships in 0.1.0): app navigation, collapsible content, table rows
**Phase:** Released. Merged to `main` and published to npm as **0.1.0** on 2026-12-12 (manual publish approved with the owner's passkey; no provenance on this version).

| Phase | State |
|---|---|
| 0 Brainstorming | Done: owner chose wave 1 (13 items); spec approved 2026-12-12 |
| 1 Strategy (CTO, PM) | Done: build on React Aria, no new dependencies; detail rows on public API only |
| 2 Design (Architect, Staff, ADRs) | Done: ADR-009 boundaries, ADR-010 table detail rows |
| 3 Planning (EM, Senior) | Done: W0–W5 in decisions/engineering-manager/wave-1.md |
| 4 Implementation | Done: W0–W5 |
| 5 Verification (QA, Security) | Done: QA pass (125 tests, 54×2 axe, 0 geometry differences against main, hover and drawer in Chromium); security pass after one fix (`safeHref` on React Aria row links) |
| 6 Delivery (DevOps, SRE) | Done: no pipeline change; one 0.1.0 bump with both changesets; merge by pull request (or fast-forward) on the owner's go-ahead; two new budgets; runbook entries for NavigationTree, detail rows, row links |

| Task group | State |
|---|---|
| W0 Spike (detail rows) | Done: the preferred `Row detail` form works (sde/wave-1.md) |
| W1 Disclosure, SkipLink, SearchField | Done: keyboard + axe tests; check green |
| W2 NavMenu, SideNav, AppHeader, AppShell | Done: 11 tests (keyboard, hover timers, drawer focus); check green |
| W3 Table detail rows, TruncatedCell, DescriptionList, EmptyState | Done: 9 tests (toggle, sort, keyboard, selection, overflow); check green |
| W4 SiteHeader variants and menus, SiteFooter, Closing | Done: v1 site tests unchanged and passing; 8 new tests; check green |
| W5 Stories, motion, README, size-limit, changeset | Done: 6 story files; `check:full` green (119 tests, 54 stories × 2 themes, 0 violations) |

| Phase | State |
|---|---|
| 0 Brainstorming | Done: spec approved by the owner 2026-12-11 |
| 1 Strategy (CTO, PM) | Done: build on React Aria, v1 scope and success criteria fixed |
| 2 Design (Architect, Staff, ADRs) | Done: ADR-001 to ADR-006 accepted |
| 3 Planning (EM, Senior) | Done: M0–M7 task list in decisions/engineering-manager/ui-package.md |
| 4 Implementation (M0–M7) | Done |
| 5 Verification (QA, Security) | Done: QA pass (85 tests, 52 contrast pairs, 39×2 axe, tarball in Next 16.5, portfolio trial gate PASS); security pass with owner actions |
| 6 Delivery (DevOps, SRE) | Done: release flow, owner setup, rollback, targets and runbook |

## Open items
- Trusted publishing (ADR-011) works: 0.2.0 was published from Actions with no token and with
  SLSA provenance (2026-12-12, run 48977525293). Releases need no passkey from now on.
- Delete the `NPM_TOKEN` secret and its npm token: nothing uses them any more (the owner's call).

## Sign-off (2026-12-12)
- Wave 1 (13 items) built and verified on `wave-1`: QA pass, security pass after one fix. Not merged,
  pushed or published; that waits on the owner.
- v1 (M0–M7) built and verified: QA pass, security pass with owner actions.
- The homepage stays standalone (ADR-008, owner's decision 2026-12-12): the portfolio trial passed its
  gate, then its branch was deleted. The two repositories share nothing.

## Milestones
| Milestone | State |
|---|---|
| M0 Toolchain, tokens, docs shell, CI | Done: check green, contrast passes light+dark, a11y sweep 0 violations |
| M1 Foundations | Done: layout, type, Button family on RAC, TextLink, Photo, IconTile, Mark; 31 tests; a11y sweep clean |
| M2 Form inputs | Done: Field parts, TextField, TextArea, Select, Checkbox(+Group), RadioGroup, Switch; keyboard + axe tests |
| M3 Dialogs and menus | Done: Popover, Tooltip, Dialog (+alertdialog), Drawer, DropdownMenu; focus, Escape, return tests |
| M4 Navigation and feedback | Done: Tabs, Breadcrumbs, Pagination, Alert, Toast (ADR-007, own region), Spinner, Skeleton, ProgressBar |
| M5 Data display | Done: Badge (soft/solid/outline), Avatar (+Group), Card, LinkCard, Table (sorting, selection, row actions) |
| M6 Site sections | Done: Section (+Group, Fill), SectionHead, RuledList, TimelineList, SiteHeader, PhotoHero, MediaCard, Closing; page story at 390/820/1440 |
| M7 Release and first user | Done: README, changeset 0.1.0, tarball install test in Next 16.5 (build, RSC, dialog form, toast), portfolio trial on the package (gate PASS; branch deleted, ADR-008) |
