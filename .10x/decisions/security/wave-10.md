# Security: wave-10

**Date:** 2026-12-22 · **Branch:** `wave-10` · **Verdict:** Pass, no findings; README hardened

## Threat model
Wave 10 renders a site's docs, help, release notes, status and search, and posts a few settings.
- **The data** (search hits, docs and help links, status updates, change notes, languages, share
  URLs) can come from other people: a CMS's editors, a forum indexed by search, a status tool.
- **The visitor** types a query and posts `helpful`, `comment`, `page`, `theme`, `intent` and
  `cookies`, and can change any of them.
- **The app** passes HTML in one place: `CodeBlock`'s `html`, from its own highlighter.
- **The package** stores nothing, loads nothing from other sites, renders no script and sets no
  cookie. Its risks are what it renders from the data, where its links and history calls go, and
  what the README leads an app to trust.

## Review
- **HTML:**
  - The one `dangerouslySetInnerHTML` is `CodeBlock`'s `html`. The prop's comment and the README
    say it must come from the app's own build, never from a visitor.
  - Search hits, status updates, change notes and incident text render as React text.
    `SearchResults` and the dialog mark the query by splitting text into runs: no HTML and no
    `RegExp` built from the query.
- **Links:**
  - Every new link is a plain `<a href>` under React's `javascript:` block, or goes through
    `safeHref`: hits, "See all results", the trigger, docs nav, pager, help topics, languages,
    share links, tags, CookieBar's settings link. The server-render tests feed `javascript:` to
    each.
  - The dialog's form `action` is the app's URL, under React's block too.
  - Share's web links open a new tab with `noopener noreferrer`; email links don't.
  - TagFilter now puts only this site's URLs in the address bar (a QA fix; another site's URL
    threw).
- **Structured data:** `jsonLd` escapes `<`, `>`, `&`, U+2028 and U+2029, so no value can close
  the tag or open a comment; tested with a closing script tag. The package renders no script.
- **Share links:** the URL and title are encoded into each network's query; tested with `&` in
  both. Nothing loads until a visitor clicks.
- **Posts and CSRF:**
  - `formFields` sits inside every new form (ThemeSwitch, CookieSettings, Helpful in both steps);
    tested.
  - The README lists what the server checks: `theme` and `intent` are one of their words, each
    `cookies` is one of the app's kinds, `helpful` is `yes` or `no`, at most once per page and
    visitor.
  - It now also says what to pass back after a React action, so a failed save doesn't silently
    change what the visitor sees.
- **Search:** the query goes only to the app's `onSearch`, with an `AbortSignal`. The README's
  example encodes it into the URL. The package sends nothing itself.
- **Theme:** `applyTheme` sets one attribute; the switch adopts the page's theme only when it is
  one of the three words. The README's cookie recipe checks the posted value before it sets the
  cookie.
- **CSP:** no inline styles in the new parts. Shiki's `style` attributes come with the app's
  `html`, and the README says so; the `ld+json` tag is data the browser never runs.
- **Injection:** no `innerHTML` (apart from `html`), `eval`, `Function`, or `RegExp` from data.
- **Privacy:** no storage, cookies, telemetry or network calls in the new parts. The stories use
  invented names, `.example` addresses and no phone numbers.
- **Dependencies:** unchanged since `main`; Shiki is the app's, not the package's.
