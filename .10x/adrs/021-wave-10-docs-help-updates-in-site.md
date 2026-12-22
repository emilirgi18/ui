# ADR-021: Wave 10 docs, help and updates in `/site`; search fed by the app; a theme kept either way

**Status:** Accepted
**Date:** 2026-12-21
**Feature:** wave-10
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 10 (spec `2026-12-21-wave-10-design.md`, approved) adds docs, help and updates parts to the
package: DocsLayout, CodeBlock, Callout, PostPager, HelpHome, Helpful, SiteSearch, SearchResults
and a search dialog, Changelog, StatusBoard, ThemeSwitch, LanguageSwitch, CookieSettings, Share,
structured-data helpers, and in-place filtering for TagFilter. Several need things no earlier part
did:
- search results from a backend the package knows nothing about;
- a theme the page must show before the script runs;
- HTML from the app's code highlighter;
- JSON that ends up inside a script tag.

`/site` reads 97.45 kB on its 100 kB line (size-limit). Measured with esbuild on today's `dist`
(brotli, about 7% above size-limit's reading), `/site` is 104.87 kB:
- CommandPalette adds 19.86 kB; React Aria's ListBox alone 15.3, Autocomplete with Menu 16.7,
  ComboBox with ListBox 24.5.
- Modal and Dialog add nothing: Gallery's photo dialog already has them.
- Switch adds 1.2, SegmentedControl 2.1, and SearchField, Pagination, LinkCard and Badge together
  1.9.

## Decision
1. **Every wave 10 part goes in `/site`** (owner). The all-of-`/site` line rises to the measured size
   after each batch, and the owner is asked before it passes 120 kB. Interactive parts get their own
   lines; a page pays only for what it imports.
2. **Search is a page, plus a dialog fed by the app** (owner):
   - SiteSearch is a GET form to the app's search page (`q`), and SearchResults lists what the
     server found. Both work without script.
   - With `onSearch(query, signal)` the dialog shows results as the visitor types. The newest
     query's answer wins; older ones are aborted and dropped.
   - Hits are plain data (`title`, `href`, `path`, `excerpt`). The package marks the query's words
     itself and takes no HTML from search.
3. **The search dialog is built on the Modal and Dialog `/site` already has, with results as links,
   not on CommandPalette.** This changes the spec's "Built on CommandPalette".
   - Down from the field moves to the first result; Up and Down move between results; Up from the
     first goes back to the field.
   - A typed letter goes back to the field and types; Enter follows the link; Escape closes.
   - A live region says "{n} results for {query}".
   - Results stay real links, so a new tab and middle click work. It saves about 18 kB, which keeps
     `/site` under the owner's 120 kB.
4. **ThemeSwitch keeps a choice either way, the app's pick** (owner):
   - `onChange(theme)` tells the app only;
   - `action` posts `theme` (`system`, `light`, `dark`) with `formFields` to a URL (works before
     the script) or a React action;
   - an app can give both.
   It sets `data-theme` on `<html>` (or `target`) at once. The package stores nothing.
5. **`data-theme="system"` follows the device in CSS alone.**
   - The dark tokens and `color-scheme: dark` apply to it under `prefers-color-scheme: dark`, and
     the `dark` custom variant gains the same media branch.
   - "System" needs no script and no `matchMedia`: an app renders `<html data-theme="system">` for a
     visitor who never chose, and nothing flashes.
   - The dark token block is written once and used for both selectors (a build step or a test
     keeps them equal; decided in the spike).
6. **CodeBlock takes the app's highlighted HTML (`html`) or plain text (`code`)** (roadmap). `html`
   goes in with `dangerouslySetInnerHTML`, under the README's rule for Prose: only HTML the app's own
   build made from its own code. Copy copies `code`, or the rendered text.
7. **Menus that must work before the script are native `<details>`**, as OnThisPage's fold is:
   LanguageSwitch's menu and DocsLayout's navigation on phones. Once the page runs, Escape and an
   outside press close them.
8. **Structured data is plain objects and a string**:
   - helpers return schema.org objects;
   - `jsonLd(data)` returns JSON with `<`, `>`, `&`, U+2028 and U+2029 escaped;
   - the app writes the `<script type="application/ld+json">` tag. The package renders no script.
9. **TagFilter filters in place only with `onChange`.**
   - Only a plain click (main button, no modifier key) is taken: it calls `onChange` and pushes the
     tag's `href`.
   - `popstate` calls `onChange` again, so Back and Forward work.
   - Without `onChange` the links load as today.
10. **Every form keeps ContactForm's shape** (ADR-020): `action`, `method`, `formFields`,
    `message`, `tone`, fixed field names. The fixed names are `helpful`, `comment` and `page`
    (Helpful); `cookies` and `intent` (CookieSettings); `theme` (ThemeSwitch); and `q`
    (SiteSearch, GET).

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| Search dialog on CommandPalette | Exists, tested; arrow keys keep focus in the field | +19.86 kB to `/site` (ListBox's collection code), past the owner's 120 kB with the wave | Decision 3 gives the same visitor-facing behaviour for about 2 kB |
| A hand-made combobox (`role="combobox"`, `aria-activedescendant`) | Focus stays in the field while arrowing | Options can't be links, so no new tab or middle click; the pattern is easy to get wrong without React Aria | Links in a dialog are simpler and keep native link behaviour |
| Theme by `matchMedia` in script only | No CSS change | The page shows light until the script runs for a dark-mode visitor who never chose | `data-theme="system"` in CSS needs no script |
| Theme posted to the app only (spec's first option) | No flash with a cookie | Apps that keep it in the browser can't use it | The owner chose both ways |
| A `/docs` entry | `/site`'s line stays near 100 | Two import paths for page parts; a docs site imports both anyway | The owner chose `/site` |
| Highlighting inside CodeBlock | No HTML from the app | Shiki is large and best at build time; Prism's grammars add up | The app highlights (roadmap) |
| A `<JsonLd>` component writing the script tag | One less step for the app | A script element from the package; CSP nonces are the app's | The app writes the tag from `jsonLd()` |

## Consequences

### Positive
- A docs or help site gets search, a theme, languages and cookie settings without any outside script,
  and its forms work before the page's script runs.
- `/site` stays under 120 kB; the dialog adds no collection code.
- "System" needs no script, so there's no flash for visitors who never chose.

### Negative
- A brand's own dark colours must also be set for `[data-theme="system"]` under the media query.
  The README shows the block.
- The search dialog's keyboard model is ours to test (arrow keys, typing back into the field); it is
  not React Aria's.
- `html` in CodeBlock is the app's responsibility, as Prose's is.

### Risks
- **`data-theme="system"` touches the `dark` variant every part compiles with.** Spike first: every
  story's geometry and contrast in light and dark unchanged, then axe under emulated dark with
  `system`.
- **Out-of-order search answers.** Tested with delayed promises; the newest query wins.
- **`<details>` menus feel unlike React Aria's popovers.** Same look as OnThisPage's fold; spiked
  in SiteHeader's `end` at 320px.

## Dependencies
- Depends on ADR-019 (page parts that use app parts live in `/site`), ADR-018's layer rule (site may
  import every app folder), ADR-020 (the form shape) and the typed-before-script fix
  (`lib/typed.ts`).
- Constrains W11: its forms keep this shape; a theme or language in an account page uses these
  parts.

## Update 2026-12-21: spike
- `data-theme="system"` is built as decided. The dark tokens are written twice, one copy under the
  media query, and a test keeps them equal (decision 5's "build step or test": a test). All 188
  stories render identically to dark on a dark device and to light on a light one.
- Two items in SiteHeader's `end` (LanguageSwitch and CartLink) push its menu button past the edge
  at 390px with 200% text. SiteHeader gains `menuEnd`, content at the end of its phone menu (default
  none, so nothing changes for an app that doesn't pass it). On phones the language links go there.

## Update 2026-12-22: built
Built as decided on branch `wave-10`. What the build added to the decision:
- **The search dialog** is RAC's Modal with link results (decision 3), and one shortcut for the
  page: SiteSearch and SearchTrigger register with a shared stack, so a page with both opens one
  dialog. The field row wraps so the field keeps 12rem with large text on a phone.
- **SearchTrigger is a native button**: React Aria's Button drops `aria-keyshortcuts`.
- **CookieSettings uses native `role="switch"` checkboxes** with our Switch's look, not React
  Aria's Switch. The look follows `checked` in CSS, so a switch turned before the script shows and
  stays turned, and the part is server-safe.
- **ThemeSwitch uses no `matchMedia`** (decision 5: "System" is CSS). With neither `value` nor
  `defaultValue` it starts from the page's `data-theme`; `target` is a selector, so a server
  component can pass it. Its buttons wrap with large text on a phone.
- **LanguageSwitch's `list` is a named list, not a landmark**, so a header menu and a footer list
  can share a page. The `menu`'s Escape is kept from a header's sheet.
- **TagFilter keeps its tag in `history.state.tagFilter`**, merged with the app's state, and the
  page's own entry learns its tag with `replaceState`, so Back to it filters again.
- **Share's links look like the small secondary buttons** beside them; web links open a new tab.
- **Sizes** (owner's decision): `/site` 109 kB for the wave (108.22 kB built); its own lines for the
  search dialog (40), Helpful (27), CodeBlock (24), Share (24), ThemeSwitch (12), LanguageSwitch
  (12), CookieSettings (12) and the server-safe docs and updates parts (17). The wave 6 line's name
  no longer says server-safe: TagFilter runs in the browser.
