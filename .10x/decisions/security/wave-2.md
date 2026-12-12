# Security: wave-2

**Date:** 2026-12-12 · **Verdict:** Pass after one fix (review: `reviews/2026-12-12-wave-2-security-review.md`)

## Threat model
The package still holds no data, secrets or network access; it renders the app's props. Wave 2
adds more link targets from data (tags, palette items, combo box rows, feature cards, logos, people,
pricing actions, a quote's source), a listener on `document` (the palette's shortcut), an
IntersectionObserver (ActionBar) and a clock (Hours). The questions: can a target from data run
script, can a listener or timer outlive its part, can a hidden control be reached, and what does a
strict CSP have to allow.

## Decisions
- **Link targets from data:** Tag is the one new part where React Aria keeps the URL in `data-href`
  and opens it itself, so it goes through `safeHref`. Palette items and combo box rows are Menu and
  ListBox items, which render a real `<a>` through React; the blocks use React Aria `Link` or plain
  `<a>`: React's guard covers them. The spec's note that palette and combo rows need `safeHref` was
  wrong; `sde/wave-2.md` records it.
- **Attributes React does not guard:** `cite` is not `href`, so React writes a `javascript:` value
  as is. Quote now drops such a source (`safeHref` decides) from the attribute and from the name's
  link. No other new part puts data in a URL attribute.
- **The palette's shortcut:** one `keydown` listener on `document`, removed on unmount or with
  `shortcut={null}`. It acts only on the exact key and modifiers, ignores keys typed inside another
  dialog, and prevents the browser's default only on a match.
- **ActionBar:** `inert` while hidden, so its off-screen links are neither focusable nor clickable;
  one observer, disconnected on unmount.
- **Hours:** reads the clock and `Intl`; an unknown time zone shows no status line instead of
  throwing; its timer is cleared on unmount.
- **CSP:** every inline style in server HTML is pinned per part by `server-render.test.tsx` and
  listed in the README, v1's hidden inputs included (a documentation gap since 0.1.0).
