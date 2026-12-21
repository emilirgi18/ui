# Security: wave-9

**Date:** 2026-12-21 · **Branch:** `wave-9` · **Verdict:** Pass, one finding fixed, README hardened

## Threat model
Wave 9 renders a shop's data and posts orders back to the app.
- **The data** (names, prices, photo and page URLs, swatch colours, map links) often comes from
  other people: a marketplace's sellers, a CMS's editors.
- **The posts** (`product`, `variant`, options, `quantity`, `line`, `remove`, `intent`, `code`,
  `rating`) go to the app's URL or server function, and a visitor can change any of them.
- **The package** keeps no cart, counts no stock, adds no money and loads no map. Its risks are
  what it renders from the data, what it fetches because of it, and what its README leads an app to
  trust.

## Review
- **Swatch colours (finding 1, fixed):**
  - ProductCard and ProductHeader drew a swatch as an SVG `fill` from the app's `color`.
  - Chromium 149 fetches a fill's `url(...)` from any site, a protocol-relative one too; Firefox
    fetched nothing (both tried).
  - So a colour like `url(https://tracker.example/t.svg#g)` in a catalogue would call that host on
    every visit, with the visitor's IP address and the page. No script runs.
  - `swatchFill` now draws any colour containing `url(` or a backslash (CSS escapes can spell
    `url(`) as empty. Tested on the server, with an escaped spelling; README.
- **Links:**
  - Every new link is a plain `<a href>`, so React 19's block of `javascript:` applies: product,
    cart line, place, map, rating, checkout, cart link, photo tiles and thumbnails, the empty cart's
    shop link.
  - The server-render tests feed `javascript:alert(1)` to each; the empty cart's `shopHref` was
    added in this review.
  - Nothing opens a new window (no `target`), so there's no tab-nabbing. The photo dialog's image
    `src` can't run script.
- **Posts (README hardened):**
  - The README already said to check the product, variant, options and stock. It now also says:
    - quantities are whole numbers from 1;
    - every `line` and `remove` must be a line of this visitor's own cart, never found by its id
      alone (otherwise one visitor could change another's cart);
    - discount codes need a rate limit;
    - a rating is 1–5, one per person;
    - a Remove post carries every quantity.
  - Before the script, the quantity field is a text input and can post any text; the server check
    covers it.
- **CSRF:** every form renders the app's `formFields` inside it (tested for ProductHeader, Cart and
  the code field). Posting by URL or a server function is the app's own protection.
- **Hydration fix (QA bug 1):**
  - The parts read only their own form's radios and quantity inputs, once on mount.
  - Option values are matched against the app's option ids and quantities parsed as whole numbers;
    anything else is ignored.
  - Lines are found by comparing `data-line` with the id as written, not by a selector built from
    it, so an id can't break or widen a query.
- **Labels:** `fill` puts the app's text in one pass with a function replacement. Names were never
  HTML (React escapes them); the bug was wrong accessible names (QA bug 3).
- **Injection:** no `innerHTML`, `eval`, `Function` or a `RegExp` built from data in the new parts.
- **CSP:**
  - Inline styles: only BeforeAfter's `--split` and `touch-action`, and React Aria's hidden radios
    and slider input. The README lists them and the server-render tests pin them.
  - Swatches use the `fill` attribute, not a style.
- **Dependencies:** unchanged since `main` (no package or lockfile change).
- **Privacy:** no storage or telemetry. Stories use invented names, streets without numbers,
  districts and towns, `.example` links, and no phone numbers. Locations links to the app's map URL
  and loads no map.

## Accepted
- A swatch colour can still be any other CSS colour the app passes, including ones that are hard to
  tell apart; the name is always shown and read.
- With a function `action`, React renders a placeholder that posts nothing before the script (README:
  use a URL or a server function).

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
