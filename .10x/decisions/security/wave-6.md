# Security: wave-6

**Date:** 2026-12-14 · **Branch:** `wave-6` · **Verdict:** Pass, one finding fixed

## Threat model
Wave 6 adds the parts of a site's other pages: post and project lists, article and case headers,
`Prose`, `OnThisPage`, `TagFilter`, `EventList`, `OpenRoles` and `CookieBar`. The inputs an
attacker could shape are the same kinds as before (URLs, labels and dates from a site's content),
with one new kind: **HTML**. `Prose` is the first part made to hold HTML a site may pass through
`dangerouslySetInnerHTML`, often written by people other than the site's developers (a CMS, guest
posts). `CookieBar` is the first part that sends a privacy choice.

## Review
- **HTML in `Prose`:** `Prose` is a `div` (or the tag in `as`) with `data-slot="prose"`; it never
  calls `innerHTML` itself and adds no script. Whatever HTML the site passes is written as it is,
  so a site that passes HTML others can write must sanitise it first. The package can't do that
  for the site without shipping a sanitiser to every page, so the README says so in bold, with
  where to do it (DOMPurify, or the Markdown tool's own). Recorded as the site's responsibility,
  like ContactForm's validation in wave 5.
- **URLs:** every new link is a real `<a href>` (a plain `<a>`, `TextLink` or `ButtonLink`), and
  CookieBar's string `action` is a real `<form action>`; React blocks `javascript:` in both. The
  server-render test feeds `javascript:alert(1)` to every URL prop (posts, tags, authors, projects,
  events, bookings, roles, the cookie policy, a link inside `Prose`, the form's action) and checks
  nothing runnable is written. `OnThisPage` builds `#id` fragments from the site's ids, which can't
  form a scheme; it finds headings with `getElementById`, never a selector built from the id.
- **The consent form:** CookieBar posts `consent=accepted` or `consent=rejected` to the site's URL
  or server function (POST by default). It sets no cookie and stores nothing; keeping the choice,
  and cross-site request protection on that endpoint, are the site's (README). Accept and Reject
  have the same look and size, so rejecting is as easy as accepting.
- **Dates:** EventList reads ISO strings with one anchored regular expression and `Intl`; anything
  else shows as text. No `Date` parsing of free text, no `eval`.
- **Injection:** no `innerHTML`, `eval` or `Function` in the new parts.
- **CSP (finding, fixed):** the article and case covers wrote `style="--pos:50% 0%"` in server HTML.
  Under a policy without `style-src-attr 'unsafe-inline'` it would be dropped and the cover's crop
  centred. Not a security hole, but it broke the promise that a strict policy changes nothing
  ("adds no inline style"). Now a class the photo inherits; pinned by the server-render test.
- **Requests and storage:** the package stores nothing and loads nothing new; covers load like any
  `Photo` (eager only with `priority`).
- **Dependencies:** none added; `npm audit --omit=dev`: 0.
- **Privacy:** no telemetry. Story data uses invented names, towns only, `.example` addresses and
  no phone numbers; the demo scenes are drawn SVGs.

## Owner actions
None new. Still open: delete the `NPM_TOKEN` secret and its npm token.
