# Engineering Manager: wave-10

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-10-design.md` · **ADR:** ADR-021

## Plan: W0–W5, 30 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 `data-theme="system"`: the dark tokens once for both selectors, `color-scheme`, the `dark` variant's media branch; every story's geometry and contrast unchanged in light and dark; axe on a few stories under emulated dark with `system` | — |
| | T0.2 The search dialog on `/site`'s Modal and Dialog with link results: arrows, typing back into the field, newest answer wins with delayed promises; its size in `/site` | — |
| | T0.3 LanguageSwitch as a `<details>` in SiteHeader's `end` at 320px with 200% text, beside CartLink; Escape and outside press close it once hydrated | — |
| W1 Server-safe | T1.1 Callout and Prose's `.markdown-alert` styles | — |
| | T1.2 PostPager | — |
| | T1.3 `iso-dates.ts`; Changelog | — |
| | T1.4 StatusBoard (summary, systems, incidents) | T1.3 |
| | T1.5 HelpHome | — |
| | T1.6 `structured-data.ts` with `jsonLd`; `share-links.ts` | — |
| | T1.7 Tests and stories for W1; sizes measured | T1.1–T1.6 |
| W2 Docs | T2.1 DocsLayout: navigation groups, nesting, current page, the phone fold, columns | — |
| | T2.2 `lib/copy.ts`; CodeBlock (`code`, `html`, title, language, wrap, the focusable region, Copy) | — |
| | T2.3 Tests and stories for W2 (with Prose, OnThisPage and Shiki-style HTML); sizes measured | T2.1–T2.2 |
| W3 Search | T3.1 `search-marks.ts` (words, case and accents, never HTML) | — |
| | T3.2 SiteSearch (GET form on SearchField) and SearchResults (count, hits, empty) | T3.1 |
| | T3.3 The search dialog and SearchTrigger: shortcut, `onSearch` with abort, the states, keyboard | T0.2, T3.1 |
| | T3.4 Tests and stories for W3; sizes measured | T3.1–T3.3 |
| W4 Settings and sharing | T4.1 `theme.ts`; ThemeSwitch (onChange, action, both; `compact`) | T0.1 |
| | T4.2 LanguageSwitch (`menu`, `list`) | T0.3 |
| | T4.3 CookieSettings; CookieBar's `settings` | — |
| | T4.4 Share (copy, share sheet, links) | T2.2 |
| | T4.5 Helpful (answer, comment, thanks) | — |
| | T4.6 TagFilter's `onChange` (plain clicks, history, `popstate`, `resultsLabel`) | — |
| | T4.7 Tests and stories for W4, before-script cases; sizes measured | T4.1–T4.6 |
| W5 Release prep | T5.1 The server-render block (`wave 10`, `evil` links); check-dist; `npm run check` | W1–W4 |
| | T5.2 README (docs, help, updates and settings sections; every form's field names; the theme recipe for both ways and the brand block for `system`; Shiki; structured data), ADR-021 update, changeset; size lines; geometry against `main`; sweeps in Chromium and Firefox, 200% text, 320px | T5.1 |

## Risks to the plan
- T0.1 touches every part's `dark:` classes. If any existing story changes, the fallback is
  `system` through `matchMedia` in ThemeSwitch only (no CSS branch); the spec's no-flash promise
  then holds only with a cookie.
- T0.2 may show the hand-made keyboard model is weak with a screen reader we can't test. The
  fallback is CommandPalette, with the owner asked about `/site` past 120 kB.
- T0.3 may crowd the 320px bar. The fallback is LanguageSwitch in the footer (`list`) and the menu
  only from 768px.
- `/site`'s size is measured after each batch; the owner is asked before 120 kB.
- Merges, pushes and publishing only on the owner's word.
