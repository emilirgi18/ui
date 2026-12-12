# Security decisions

Principles: nothing ships but `dist`, `bin`, README and LICENSE; no network calls, telemetry or raw
HTML in the package; every href handed to a React Aria row goes through `safeHref`; workflow actions pinned to SHAs; the owner's private details never enter the
repo or the package.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Reviewed 2026-12-12, pass with owner actions |
| wave-1 | [wave-1.md](wave-1.md) | Reviewed 2026-12-12, pass after one fix (row links) |
