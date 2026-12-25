# Security: wave-14

**Date:** 2026-12-25 · **Branch:** `wave-14` · **Review:**
`reviews/2026-12-25-wave-14-security-review.md` · **Verdict:** Pass (no findings above Info)

## Threat model

- **What ships.** New colour values, a touch utility, and props that let a Server Component pass
  strings: Pagination's `{page}` patterns, FileUpload's native input before the script, Slider's
  `name`, ContactForm's `encType`, PeopleRow and LogoRow without pictures, PageTop.
- **What the parts handle.** Values from the URL (a query, a page number) turned into links; files
  a visitor picks, before or after the script runs; names turned into initials.
- **Who could abuse it.** A visitor who crafts a URL (`{page}` or markup in a query, a page that does
  not exist); someone posting a wrong or large file with no script; a site that puts its users'
  data into crumbs or names.
- **What must not leak.** Nothing is stored or sent by the package; the owner's details must not
  reach the repository's package files.

## Review

| Area | Finding | State |
|---|---|---|
| Pagination patterns | `{page}` is replaced only with a whole page that exists (`whole()` and the clamp; NaN, Infinity and 999 tested). The pattern itself is the app's. The recipe encodes the query, so a query of `{page}` stays `%7Bpage%7D` (tested) | Pass |
| Links from data | PageTop's crumbs, PeopleRow and LogoRow render the app's strings as text and plain `href`s; React replaces a `javascript:` URL, as the README's "Links from data" says | Pass |
| File upload before the script | The native input posts whatever the browser lets through `accept`, with no size limit; a file picked before hydration is checked once the script runs (a wrong type is refused and the input cleared, tested). The server must check type, size and count; the README says so | Info, documented |
| One `cv` entry | The hidden React Aria input no longer posts an empty entry beside the file (tested; Chromium and Firefox posts) | Pass |
| `encType` | Set only for a string `action`; a server function keeps React's own encoding | Pass |
| CSP | FileUpload with `name` sends no `style` attribute in the server HTML (tested); the README's CSP list now says so. Slider still writes its positions, as listed | Pass |
| Raw HTML | None added; `innerHTML` appears only in tests that read server HTML | Pass |
| Scroll padding | CSS only; nothing from data | Pass |
| Dependencies | None added or changed | Pass |
| The owner's details | None in the package, recipes or README. The old site's address appears only in the wave's planning notes, as the owner's own reference for the dark ground | Pass |
