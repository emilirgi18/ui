---
'@emilirgi/ui': patch
---

The pure helpers work on the server: `cleanCode`, `checkFiles`, `acceptsFile`, `formatFileSize`,
`normalizeHex`, `fieldStyles`, `inputStyles`, `initials` and `pageRange` now come from modules
without `"use client"`. Before, a server function or Server Component that called one got a client
reference and failed ("Attempted to call cleanCode() from the server"), though the README cleans a
code on the server with `cleanCode`. The build now checks that every helper an entry exports can
run on the server. Found by the docs site.
