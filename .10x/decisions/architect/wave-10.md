# Architect: wave-10

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-10-design.md` · **ADR:** ADR-021

## Components and boundaries
| Part | Kind | Uses |
|---|---|---|
| Callout | server-safe | the tone pairs from `feedback/Alert`'s look (no import of Alert's live region) |
| Prose's `.markdown-alert` | CSS only | `site.css` |
| PostPager | server-safe | `lib/safe-href` |
| Changelog | server-safe | `data/Badge`, a shared `dates.ts` helper for ISO dates |
| StatusBoard | server-safe | the same date helper |
| HelpHome | server-safe | `data/LinkCard`'s card pattern; a SiteSearch passed in as a node |
| DocsLayout | server-safe | `<details>` for nested groups and the phone fold |
| CodeBlock | client (copy) | `lib/hydrated`, `lib/copy.ts` (the clipboard, shared with Share) |
| SiteSearch | client | `forms/SearchField`, the search dialog when `onSearch` is given |
| search dialog (internal), SearchTrigger | client | the Modal and Dialog `/site` already uses (Gallery's), `lib/hydrated` |
| SearchResults | server-safe | `search-marks.ts` (pure: marks the query's words), `navigation/Pagination` passed by the app |
| Helpful | client (form status) | the form shape of ContactForm, `forms/TextField` (`TextArea`) |
| ThemeSwitch | client | `lib/hydrated`, a plain form; `theme.ts` (pure: apply, read) |
| LanguageSwitch | client (closing the fold) | `<details>`, `lib/safe-href` |
| CookieSettings | client | `forms/Switch`, the form shape |
| Share | client (copy, share sheet) | `lib/copy.ts`, `share-links.ts` (pure) |
| structured data | pure, no React | `structured-data.ts`, reads `opening-hours.ts`' `Week` |
| TagFilter `onChange` | client (it was server-safe) | `history`, `popstate` |
| CookieBar `settings` | unchanged kind | — |

Every module stays in `src/site`, except `lib/copy.ts`, a small app-level helper. Nothing in an app
folder imports site. TagFilter becomes a client module. Its server HTML stays identical, and
check-dist's count of client modules rises.

## Geometry
- DocsLayout:
  - one column under 768px: the navigation fold, then the page;
  - from 768px: the navigation (16rem) and the page, with OnThisPage folded above the text;
  - from 1024px: three columns (16rem, the page at its reading width, OnThisPage 14rem);
  - the navigation and the aside are sticky under the header, with their own scroll.
- CodeBlock: never wider than its box (`min-w-0`); the code scrolls inside, or wraps with `wrap`.
- HelpHome topics: 1 column, 2 from 640px, 3 from 1024px. Changelog and StatusBoard: one column at
  reading width.
- Search dialog: full screen under 640px, a 40rem panel from the top third on wider screens; the
  results list scrolls inside.
- ThemeSwitch, LanguageSwitch: fit SiteHeader's `end` at 320px (ThemeSwitch `compact` there).

## Data flow
- **In:** props only. Search hits come from the app's `onSearch`, status and changelog entries from
  the app's data, choices from `value`.
- **Out:** form posts to the app's action (`helpful`, `comment`, `page`; `cookies`, `intent`;
  `theme`), a GET to the search page (`q`), `onChange` callbacks (ThemeSwitch, TagFilter), the
  clipboard and the share sheet. Nothing is fetched or stored.
- **The page's state the package writes:** `data-theme` on `<html>` (ThemeSwitch) and the history
  entry (TagFilter in place). Both are what the visitor asked for, at the moment they asked.

## Failure modes
| Failure | Behaviour |
|---|---|
| `onSearch` rejects | "Search isn't working right now", and "See all results" still links to the search page |
| `onSearch` is slow, the visitor types on | The older answer is aborted and never shown |
| No clipboard (an old browser, an insecure page) | Copy says "Couldn't copy"; the text stays selectable |
| No share sheet | The Share… button isn't shown; the links remain |
| The script never runs | Search, Helpful, CookieSettings, ThemeSwitch with a URL action, LanguageSwitch, DocsLayout and TagFilter all work as plain HTML; copy and share sheet are absent |
| A `data-theme` value the CSS doesn't know | Light, as today |
| An unknown status or change kind | Rendered under its own word, in development a console warning |
