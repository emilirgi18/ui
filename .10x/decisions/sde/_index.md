# SDE decisions

Conventions every module follows: a `data-slot` on every root; `"use client"` only on modules that
use React Aria or hooks (`scripts/check-dist.mjs` enforces it on `dist`); `composeClass` for React
Aria's function className; colours only through role tokens; no motion outside `motion.css`.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | v1 built (M0–M7), 2026-12-12 |
| wave-1 | [wave-1.md](wave-1.md) | Built (W0–W5), 2026-12-12 |
| wave-2 | [wave-2.md](wave-2.md) | Built (W0–W7), 2026-12-12 |
| wave-3 | [wave-3.md](wave-3.md) | Built (W0–W5), 2026-12-13 |
| wave-4 | [wave-4.md](wave-4.md) | Built (W0–W6), 2026-12-14 |
| wave-5 | [wave-5.md](wave-5.md) | Built (W0–W4), 2026-12-14 |
| wave-6 | [wave-6.md](wave-6.md) | Built (W0–W5), 2026-12-14 |
| wave-7 | [wave-7.md](wave-7.md) | Building: W0 done, W1 in progress, 2026-12-20 |
| wave-8 | [wave-8.md](wave-8.md) | W0–W5 done 2026-12-20 (input, data, overlays, the React Hook Form adapter, release prep); merged and pushed 2026-12-21 |
| dates-split | [dates-split.md](dates-split.md) | Built 2026-12-21; merged into `main` on the owner's word, 2026-12-21 |
| fix-site-case-clash | [fix-site-case-clash.md](fix-site-case-clash.md) | Fixed 2026-12-21: `site/hours.ts` → `opening-hours.ts`, case guard in check-dist; merged into `main` on the owner's word, 2026-12-21 |
| wave-9 | [wave-9.md](wave-9.md) | W0–W5 built and review fixes (choices kept across hydration): quantity posts from the visible input; shop and place parts without script; RatingInput, ScrollRow, BeforeAfter (touch trialled), Locations; ProductHeader with the shared photo dialog; Cart with the timed post |
| fix-typed-before-script | [fix-typed-before-script.md](fix-typed-before-script.md) | Fixed 2026-12-21 on its branch: text typed before the script stays in the text, search, number and colour fields, the site forms and the React Hook Form adapter; merged into `main` and pushed on the owner's word, 2026-12-21 |
| wave-10 | [wave-10.md](wave-10.md) | W0–W5 done: `data-theme="system"`; the server-safe parts and helpers; DocsLayout and CodeBlock; search; ThemeSwitch, LanguageSwitch, SiteHeader `menuEnd`, CookieSettings (native switches), CookieBar `settings`, Share, Helpful, TagFilter in place; README, changeset, size lines; `/site` 108.22 kB (line 109); ready for verification |
| wave-11 | [wave-11.md](wave-11.md) | W0–W5 done: fields, frame, sign-in forms; onboarding and security; billing and team; README, changeset, no-script and hydration harnesses (MemberList's Save before the script fixed), geometry unchanged |
| fix-choices-before-script | [fix-choices-before-script.md](fix-choices-before-script.md) | Fixed 2026-12-23 on `wave-11`: a box, switch, radio or time chosen before the script shows at once and stays (Checkbox, CheckboxGroup, Switch, RadioGroup, TimeSlots); patch changeset |
| wave-12 | [wave-12.md](wave-12.md) | W0 spike (colours, geometry, Intl, per-column lines, canvas past 5,000 points); W1 core, frame, BarChart, LineChart, Sparkline; W2 areas, bands, reference lines, SegmentedBar, bullets, dumbbells; W3 pie, donut, scatter, histogram, box and strip; W4 heatmaps, calendar, waterfall, funnel, small multiples; W5 live and large (`useRollingData`, `live`, canvas, the two-step frame); W6 README, changeset, ADR-023 update |
| fix-radio-tab-and-touch | [fix-radio-tab-and-touch.md](fix-radio-tab-and-touch.md) | Fixed 2026-12-25 on its branch: before the script, Tab enters a radio group on the radio picked now (RadioGroup, TimeSlots, RatingInput, ProductHeader); SearchField's Clear and ComboBox's button 44px on touch |
| wave-13 | [wave-13.md](wave-13.md) | R0–R4 built on `wave-13`: 17 recipe pages for Fernlow in `recipes/` (typed, tested, 20 stories), aliases for tsc, Storybook and Vitest, README Recipes section; SignupForm's field kept at 44px on phones (patch); gaps listed; a11y 295×2 clean, no-script posts in Chromium and Firefox |
| wave-14 | [wave-14.md](wave-14.md) | D, T, F, C, R built on `wave-14`: dark ground `#202023` and surface `#2a2a2e`; every control 44px to a finger (`touch-target`); FileUpload posts without a script, Slider `name`, ContactForm `encType`; Pagination patterns, PeopleRow and LogoRow without pictures, `titleLevel` 2, PageTop (plain trail, for size); recipes use them; the header scroll fix found in V; gaps left: no icon set |
| wave-15 | [wave-15.md](wave-15.md) | Docs site S0–S9: install test of 0.5.0 from npm (44 s), the frame, the docs engine (props from the `.d.ts`, examples as code run, framed whole-page examples, search, coverage), the main page, guides, entry indexes and changelog, 99 part pages (Foundations, Forms, Dates, Navigation, Overlays, Feedback, Data, Accounts, Helpers), 80 site-part pages in the site entry's 13 groups, 22 chart pages and 6 React Hook Form pages; every export of every entry documented (342 values, 464 types); four example apps (a dashboard, a shop, the recipes as a company site, accounts and booking) with every file of their code; S8's checks of every route (axe light and dark, a touch phone, 320px, 200% text, every link, scripts off, 110 claims) and the site's fixes; thirty package findings; S9 live at ui.irgi.eu; the fix wave: every finding but 6 and 4's prop sweep fixed on `fix-site-findings` for 0.5.1 (27 commits with the scrolling DataTable's header and phone columns, the full check clean, tried in a copy of the site), PR emilirgi18/ui#13 merged; 0.5.1 published (Version PR #14, tag `v0.5.1`) and the site moved to it (site `4b89881`, pushed); finding 4: a doc comment on every declared prop on `fix-prop-docs` (`71ef0e6`, `docs:check`; not pushed) |
