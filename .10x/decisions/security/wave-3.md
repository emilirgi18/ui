# Security: wave-3

**Date:** 2026-12-13 · **Branch:** `wave-3` · **Verdict:** Pass, no findings to fix

## Threat model
Wave 3 adds looks and ready-made parts that take content and links from the app: card links
(`LinkCard`, `StatCard`, `ProfileCard`, `ListCard` rows and "See all"), `PageHeader` sub-page
links, `SideNav` slots, and a form's `SaveBar`. The inputs an attacker could shape are the same as
before: hrefs and labels that come from an app's data.

## Review
- **URLs:** every new link renders a real `<a href>` (React Aria `Link` or `TextLink`), so React's
  `javascript:` block holds; none keeps its URL in `data-href`. `PageHeader` also passes its hrefs
  through `safeHref`. The server-render test feeds `javascript:alert(1)` to every new link prop
  and checks no runnable URL is written.
- **Injection:** no raw HTML, `innerHTML`, `eval` or `Function`; tooltip names are text.
- **Storage:** the folding menu stores nothing (ADR-013); the README's cookie example is the
  app's choice and holds only "folded" or "full".
- **CSP:** no new inline style (server-render test: only wave 1's tree and table levels).
- **Listeners and timers:** AppShell's media listeners unsubscribe; the strip tooltip's timer is
  cleared on hide and on unmount.
- **Hidden controls:** a clean SaveBar is `hidden` (out of the tab order); the drawer's copy of
  the menu never carries the strip's handlers.
- **Dependencies:** none added; `npm audit --omit=dev`: 0.
- **Privacy:** no requests or telemetry; story data uses invented names, towns only, `.example`
  addresses.

## Owner actions
None new. Still open from 0.2.0: delete the `NPM_TOKEN` secret and its npm token.
