# Architect: wave-14

**Date:** 2026-12-25 · **ADRs:** ADR-025 (dark ground), ADR-026 (server-passable props, FileUpload's
native input)

- **Tokens.** Only the `.dark` and `system` blocks of `tokens.css` change. Role names stay; no
  component reads a raw colour.
- **Client and server.**
  - Pagination stays a client part and takes strings as well as functions.
  - PageTop is server-safe and renders the client Breadcrumbs.
  - PeopleRow stays server-safe, with `initials` from `lib`.
- **FileUpload** keeps one named input for its whole life: visible before hydration, hidden after.
  A file picked early stays with it.
- **Failure modes.** A file picked before the script is lost at hydration (tested). A page number
  from a URL that is not a page (clamped). A contrast regression (tested).
