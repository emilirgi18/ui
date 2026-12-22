---
'@emilirgi/ui': minor
---

Wave 10: docs, help and updates, in `@emilirgi/ui/site`. Parts for documentation, a help centre,
search, release notes, a status page, theme and language choices, cookie settings and sharing. An
app that upgrades and changes nothing looks and works the same.

- Docs: `DocsLayout` (grouped navigation, the page, and an `OnThisPage` beside it; a folded "Docs
  menu" on phones), `CodeBlock` (Copy, a title and the language; takes your highlighter's HTML, and
  Shiki's dark colours follow the page), `Callout` (note, tip, warning, danger; `Prose` draws
  Markdown's `> [!NOTE]` alerts the same way) and `PostPager`.
- Help: `HelpHome` (topics with their counts, the most read, a way to write to you) and `Helpful`
  ("Was this helpful?", a thanks, an optional comment).
- Search: `SiteSearch` (a GET form to your search page that works before the script),
  `SearchResults` (the count and each hit, the query's words marked ignoring case and accents, never
  HTML from a hit) and `SearchTrigger`. With `onSearch`, Ctrl+K, ⌘K and `/` open a search dialog
  with results as the visitor types; only the newest query's answer shows.
- Updates: `Changelog` (versions with their changes by kind) and `StatusBoard` (systems, current and
  past incidents; status as an icon and a word).
- Settings: `ThemeSwitch` (System, Light and Dark, kept through `onChange`, a form `action` or
  both), `LanguageSwitch` (a `<details>` menu or a row of links), `CookieSettings` (native switches
  that post `cookies` and `intent`) and `Share` (your links, Copy link, the device's share sheet).
- `data-theme="system"` follows the device's setting in CSS, with no script; `applyTheme` sets a
  theme from your own code. The README shows the cookie recipe that avoids a flash.
- Helpers: `shareLinks` and structured data for search engines (`articleData`, `breadcrumbData`,
  `faqData`, `organizationData`, `localBusinessData`, `productData`, `eventData`, and `jsonLd` for the
  tag's text, escaped so nothing can end the tag).
- `SiteHeader` takes `menuEnd`, content at the end of the phone menu. `CookieBar` takes `settings`,
  a link to your cookie settings page, and its buttons now wrap instead of running past the edge
  on a 320px screen with large text. `TagFilter` takes `onChange` to filter in place, with the
  address bar, Back and Forward, and `resultsLabel`; it now runs in the browser.
- `/site` grows from about 97 kB to 108 kB (brotli), with its own lines for the new parts. Pages that
  import only the parts they use pay for those.
- Content security policy: `CodeBlock`'s `html` from Shiki carries Shiki's colours in `style`
  attributes (the README lists them).
