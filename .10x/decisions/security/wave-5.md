# Security: wave-5

**Date:** 2026-12-14 · **Branch:** `wave-5` · **Verdict:** Pass, no findings to fix

## Threat model
Wave 5 adds parts that take URLs and content from the site: Pricing's yearly links, the FAQ's
aside, the logo wall's links, people's bios, the gallery's photos (`src`, `full`), the ways to
reach a company (`href`, `link`), ContactForm's `action` and answer, and NotFound's links. The
inputs an attacker could shape are the same as before: URLs and labels from a site's content.
ContactForm is the second part, after SignupForm, that sends what the visitor types, and the first
to send free text.

## Review
- **URLs:** every new link is a real `<a href>` (`TextLink`, `ButtonLink` or a plain `<a>`), and
  ContactForm's string action is a real `<form action>`; React blocks `javascript:` in both. The
  gallery's `full` is a tile's `href` (blocked the same way) and the dialog image's `src`, which a
  browser fetches and never runs. The server-render test feeds `javascript:alert(1)` to each and
  checks nothing runnable is written. `mailto:` and other schemes pass through, as the README says.
- **External links:** a way's `link` with `external` gets `target="_blank"` and
  `rel="noopener noreferrer"` (tested).
- **The form:** ContactForm checks only that the fields are filled and the address is an email
  address (`required`, `type="email"`). It keeps and sends nothing itself. The site's URL or server
  function receives the fields, so validation, spam checks, send limits and cross-site request
  protection stay the site's (README). It posts by default, which keeps the message out of URLs and
  server logs; `method="get"` is the site's choice. `errors`, `message` and `defaultValues` render
  as text and values, which React escapes.
- **Injection:** no raw HTML, `innerHTML`, `eval` or `Function` in the new parts.
- **CSP:** no new inline style in server HTML (server-render test). The price switch is a
  stylesheet rule; the gallery's overlay sets its styles through the DOM after the page runs, which
  a policy doesn't block.
- **Requests and storage:** the package stores nothing. The gallery loads a full image only when it
  is shown; nothing is prefetched.
- **Dependencies:** none added; `npm audit --omit=dev`: 0.
- **Privacy:** no telemetry. Story data uses invented names, towns only and `.example` addresses,
  and no phone numbers. The demo scenes are drawn SVGs.

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
