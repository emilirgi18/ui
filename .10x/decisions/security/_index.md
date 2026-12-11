# Security decisions

Principles: nothing ships but `dist`, `bin`, README and LICENSE; no network calls, telemetry or raw
HTML in the package; workflow actions pinned to SHAs; the owner's private details never enter the
repo or the package.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Reviewed 2026-12-12, pass with owner actions |
