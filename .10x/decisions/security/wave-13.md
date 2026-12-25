# Security: wave-13

**Date:** 2026-12-25 · **Branch:** `wave-13` · **Review:**
`reviews/2026-12-25-wave-13-security-review.md` · **Verdict:** Pass after one fix (Low)

## Threat model

- **What ships.** The package changes by one class (SignupForm). The recipes live in the repository
  and are copied into apps, so they run inside someone else's site, with that site's server behind
  their forms. Whatever a recipe gets wrong, it gets wrong on every site that copies it.
- **What the pages handle.** Text typed into two forms, one file (a CV), values from the URL
  (`q`, `page`, `kind`), and nothing stored. The pages send nothing themselves: every post goes to
  the `action` the app passes.
- **Who could abuse it.** A visitor who crafts a URL: markup in a query, or a page or kind that does
  not exist. A bot filling the forms. Someone posting a large or wrong file to the application
  without a script.
- **What must not leak.** The owner's details; real people, addresses or phone numbers in the sample
  content.

## Review

| Area | Finding | State |
|---|---|---|
| Links | Only `/`, `#`, `https://*.example` and `mailto:` on `.example`, enforced by the recipes test on every page. The one outside link (status) opens with `rel="noopener noreferrer"` (SiteFooter) | Pass |
| Data leaving the page | No `fetch`, beacon, socket, storage or cookie in `recipes/`; forms post only to the app's `action` | Pass |
| Raw HTML | No `dangerouslySetInnerHTML`, `innerHTML` or `eval`; a query with markup prints as text (tested) | Pass |
| URL values | The search query is encoded into its page links. An unknown `kind` shows every integration. `page` went to Pagination as given, so links pointed at pages that do not exist: now kept whole and in range (tested) | Fixed (Low) |
| File upload | `accept` and the 5 MB limit are only the browser's, and the no-script input has none. Without a script, two `cv` entries arrive. The README now says to check type and size on the server and to take the entry that has a file | Documented |
| Honeypot | `website` on both forms; the README now says the server drops a send that fills it | Documented |
| CSP | The recipes write no `style` (tested). FileUpload, the choices and Slider write `style` attributes on the server, as the README's CSP section already lists; nothing new | Pass |
| Sample content | Invented company, people, towns and outlets; `.example` contacts; no phone or house number (tested); the proof is marked as invented in `company.ts` and the README | Pass |
| Dependencies | None added; `package.json` changes only the typecheck script | Pass |
| The owner's details | None in the repository files of the wave | Pass |
