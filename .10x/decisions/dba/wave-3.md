# DBA: wave-3

**Date:** 2026-12-13

Not applicable: the package has no data layer. The folding menu's state lives in AppShell (owned by
the page when controlled) and the package stores nothing; the README advises the app to keep it
in a cookie. SaveBar reads `dirty` from the page and submits the page's own form.
