# Staff Engineer: wave-10

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-10-design.md` · **ADR:** ADR-021

## Patterns
- **Files in `src/site/`, one component per file:** `Callout.tsx`, `PostPager.tsx`,
  `Changelog.tsx`, `StatusBoard.tsx`, `HelpHome.tsx`, `DocsLayout.tsx`, `CodeBlock.tsx`,
  `SiteSearch.tsx` (with SearchTrigger), `search-dialog.tsx` (internal), `SearchResults.tsx`,
  `Helpful.tsx`, `ThemeSwitch.tsx`, `LanguageSwitch.tsx`, `CookieSettings.tsx`, `Share.tsx`.
- **Pure helpers:** `search-marks.ts`, `theme.ts`, `share-links.ts`, `structured-data.ts`,
  `iso-dates.ts` (a date and a time from ISO strings, with `locale` and `timeZone`); and
  `lib/copy.ts`. No file name differs from another only by case; "dates" is taken by the date
  fields, so the helper is `iso-dates.ts`.
- **Exports** from `src/site/index.ts` after EventCalendar, with their types. The structured-data
  helpers and `shareLinks` are named exports of `/site` too; they import no React.
- **Tests:**
  - `site-docs.test.tsx`: DocsLayout, CodeBlock, Callout, PostPager.
  - `site-help.test.tsx`: HelpHome, Helpful.
  - `site-search.test.tsx`: SiteSearch, the dialog, SearchResults.
  - `site-updates.test.tsx`: Changelog, StatusBoard.
  - `site-settings.test.tsx`: ThemeSwitch, LanguageSwitch, CookieSettings, Share, TagFilter in
    place, CookieBar's link.
  - Pure tests: `search-marks.test.ts`, `structured-data.test.ts`, `share-links.test.ts`,
    `theme.test.ts`.
  - A `wave 10` block in `server-render.test.tsx` with `evil` links.
  - The before-script cases in `site/before-script.test.tsx`.
- **Stories:** `Docs.stories.tsx` ("Site/Docs": the layout with navigation and OnThisPage, code,
  callouts, Prose with Markdown alerts, post pager), `Help.stories.tsx` ("Site/Help": the help
  home, search page and dialog, Helpful), `Updates.stories.tsx` ("Site/Updates": changelog, status
  board), `Settings.stories.tsx` would clash with the app's "Settings" stories, so
  `SiteSettings.stories.tsx` ("Site/Settings and sharing").
- **Props** follow the site parts: `titleLevel` for lists of titled items, `labels` of plain
  strings filled with `fill`, counts as `{ one, other }`, `className` last.

## Cross-cutting
- **Forms:** ContactForm's shape and markup for the status region and alert. `useFormStatus` drives
  "Sending…". Fields keep what was typed before the script (`lib/typed.ts`).
- **Before the script:** `useHydrated` gates the copy button, the share sheet and the dialog's
  shortcut. Server HTML never shows a control that can't work yet; a copy button's place is held
  by an empty box of the same size.
- **Links:** every `href` through `safeHref`; search hits' `href` too.
- **Text, never HTML,** from search and status data; marks are `<mark>` elements around text runs.
- **Theme CSS:** the dark tokens live once, and a test compares the `.dark` and the
  `[data-theme='system']` blocks (or a script writes one from the other; decided in W0).
- **CSP:** no new inline style from the package. The README notes Shiki's inline styles.
- **Story data:** invented products and docs (a ceramics studio's booking app, a kiln-firing API);
  `.example` contacts; no phone numbers; dates in 2027.
