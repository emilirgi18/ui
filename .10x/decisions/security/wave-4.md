# Security: wave-4

**Date:** 2026-12-14 · **Branch:** `wave-4` · **Verdict:** Pass, no findings to fix

## Threat model
Wave 4 adds marketing parts that take URLs and content from the site: SignupForm's `action`,
VideoFrame's `src`, `poster` and captions, menu cards, the announcement bar's link, FeatureGrid
list titles, quote `cite`s, Closing's action and the minimal footer's links. The inputs an
attacker could shape are the same as before: URLs and labels from a site's content. SignupForm is
the first part that sends data the visitor types.

## Review
- **URLs:** every new link is a real `<a href>` (React Aria `Link`, `TextLink`, `ButtonLink` or a
  plain `<a>`), and SignupForm's string action is a real `<form action>`; React blocks
  `javascript:` in both, and in the video's `src`. Quote and QuoteRow pass `cite` through
  `safeHref`. The server-render test feeds `javascript:alert(1)` to each and checks nothing runnable
  is written. `poster` and the captions' `src` are fetched, never run.
- **External links:** menu cards and footer links with `external` get `target="_blank"` and
  `rel="noopener noreferrer"` (tested).
- **The form:** SignupForm checks only that the field holds an email address (`type="email"`,
  required). It keeps nothing and sends nothing itself: the page's URL or server function receives
  the address, so validation, rate limits and consent stay the site's (README).
- **Injection:** no raw HTML, `innerHTML`, `eval` or `Function`.
- **CSP:** no new inline style (server-render test); the header's switch is a stylesheet rule.
- **Storage and requests:** the package stores nothing (the bar's dismissal is the app's); the
  video loads nothing before the press (`preload="none"`), and a loop rests under reduced motion.
- **Dependencies:** none added; `npm audit --omit=dev`: 0.
- **Privacy:** no telemetry; story data uses invented names, towns only and `.example` addresses;
  the demo video was drawn on a canvas.

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
