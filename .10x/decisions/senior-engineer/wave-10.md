# Senior Engineer: wave-10

**Date:** 2026-12-21

## Approach per task
- **Callout:** `<aside data-slot="callout" data-tone>` with an icon (`aria-hidden`), a title
  (`<p>`, bold; a heading would break the page's outline) and the body. Tones map to the existing
  info, success, warning and danger pairs. `.markdown-alert` gets the same look through `site.css`
  selectors under `[data-slot='prose']`; its own title (`.markdown-alert-title`) is kept.
- **PostPager:** a `nav` named "More posts" holding two links, each with a small "Previous" or
  "Next" line and the title; `rel` set; a lone link keeps its side.
- **`iso-dates.ts`:** `formatIsoDate(iso, locale, timeZone)` and `formatIsoTime`, both via
  `Intl.DateTimeFormat`. A date-only string is formatted in UTC so server and browser agree. An
  invalid string renders as given, with a development warning.
- **Changelog:**
  - `<article id>` per entry, its id from the version (`v1.4.0`) or the date;
  - `h{titleLevel}` holds the version, the title and `<time dateTime>`;
  - changes are grouped in a fixed order (added, changed, fixed, removed, security), each group a
    `ul` under a Badge-styled label.
- **StatusBoard:** the worst-of summary from a rank table, in an `h2`-level region (the app sets
  the level). Systems are a `ul` of name, icon and word. Incidents are `article`s with updates as an
  ordered list (`<time>`, status word, text). Every status is a word plus an icon, never colour
  alone.
- **HelpHome:** `section` with a title, the search slot, topics as `ul` of cards (`LinkCard`'s
  stretched-link pattern: one link in the heading), popular as a `RuledList`-like list, and the
  contact node.
- **`structured-data.ts`:** typed inputs → objects with `@context` and `@type`; `jsonLd` is
  `JSON.stringify` then replacing `<`, `>`, `&`, U+2028 and U+2029 with `\u` escapes; a test
  round-trips through `JSON.parse`. `localBusinessData` turns a `Week` into
  `openingHoursSpecification`.
- **`share-links.ts`:** `encodeURIComponent` on the url and title into each network's documented
  share URL; mailto with subject and body.
- **DocsLayout:**
  - Grid columns per the architect's widths. The navigation is a `nav` with groups of `h2`
    (`sr-only`-free, visible small caps style) and `ul`s.
  - A nested list is a `<details>`, open when it holds the current page (computed on the server
    from `current`).
  - The phone fold is a `<details>` with a summary "Docs menu" (and the current page's name).
- **`lib/copy.ts`:** `copyText(text)` with `navigator.clipboard.writeText`. A rejection or no
  clipboard returns false; there is no `execCommand` fallback, since it is deprecated and needs a
  selection hack.
- **CodeBlock:**
  - A `figure` with a header (title, language and the Copy button), then a `pre`. The `pre` gets
    `tabindex=0`, `role="region"` and a label only when it overflows: a ResizeObserver once
    hydrated, and none on the server.
  - `html` goes in a `code` with `dangerouslySetInnerHTML`.
  - Copy is our Button after hydration and a same-size empty span before. "Copied" goes to a polite
    live region.
- **`search-marks.ts`:**
  - Split the query into words; build a folded copy of the text (NFD, combining marks removed,
    lower case) with an index map back to the original.
  - Find every word's ranges, merge overlaps, and return runs `{ text, marked }` for React to render
    as text and `<mark>`.
- **SiteSearch:** `<form role="search" method="get" action>` with our SearchField `name="q"`.
  With `onSearch`, once hydrated:
  - a document keydown listener for Ctrl/Cmd+K and `/` (not while typing in a field) opens the
    dialog with the box's text;
  - SearchTrigger opens it too.
- **Search dialog:** `/site`'s ModalOverlay, Modal and Dialog; a SearchField; a `ul` of links.
  - Arrow handling on the field and the list: Down from the field to the first link; Up and Down
    between links; Up from the first back to the field.
  - A printable key on a link refocuses the field and lets the key type.
  - Debounce 150 ms; one AbortController per query; a sequence number drops late answers.
  - A polite live region with the count, or "Searching…" after 400 ms.
  - The last item is "See all results" to `action?q=`.
- **SearchResults:** an `ol` of hits (title link in `h{titleLevel}`, path, excerpt with marks), the
  count as an `h`-less status line, the empty node.
- **ThemeSwitch:**
  - A `form` when `action` is given (else a `div` with `role="group"`), named "Theme". Three
    buttons named `theme` with their values, `type="submit"` with an action and `type="button"`
    without; the current one has `aria-pressed="true"`.
  - A click sets `data-theme` on the target at once, then calls `onChange`. With an action, the
    form is submitted (a plain URL form submits natively; the click handler only applies the theme
    first).
  - `theme.ts`: `applyTheme(el, theme)` and the allowed values.
- **LanguageSwitch:**
  - `menu`: a `details` with a summary (a globe icon, the current label, "Language" as the name),
    and a `ul` of links with `hrefLang` and `lang`. Once hydrated, Escape on it and a pointerdown
    outside close it.
  - `list`: an inline `ul`.
- **CookieSettings:**
  - A form: each category a row with label and description. A required category shows "Always on"
    text; the others use our Switch, `name="cookies"`, `value={id}`, `defaultSelected` from
    `value`.
  - Three submit buttons named `intent`. ContactForm's status markup.
- **Share:** a `ul` of the app's links; once hydrated, a Copy link button (`copyText`, "Link
  copied" live) and, when `navigator.share` exists, a Share… button calling it with `{ url, title }`
  (an AbortError is ignored).
- **Helpful:** a form with `page` hidden and two submit buttons `name="helpful"`. With `answered`:
  the thanks `message` in the status region and, with `comment`, our TextArea `name="comment"`, the
  hidden `helpful` and Send.
- **TagFilter `onChange`:**
  - Becomes `'use client'`. Links stay links; an `onClick` on each, when `onChange` is given and it
    is a plain left click, prevents the default, calls `onChange(id)` and does
    `history.pushState({ tag: id }, '', href)`.
  - A `popstate` listener reads `event.state?.tag` (or "all"). `resultsLabel` sits in a polite
    live region.
