# Security decisions

Principles: nothing ships but `dist`, `bin`, README and LICENSE; no network calls, telemetry or raw
HTML in the package; every href handed to a React Aria row or tag goes through `safeHref`, and no URL attribute React leaves unguarded (`cite`) takes a `javascript:` value; workflow actions pinned to SHAs; the owner's private details never enter the
repo or the package.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Reviewed 2026-12-12, pass with owner actions |
| wave-1 | [wave-1.md](wave-1.md) | Reviewed 2026-12-12, pass after one fix (row links) |
| wave-2 | [wave-2.md](wave-2.md) | Reviewed 2026-12-12, pass after one fix (Quote `cite`) |
| wave-3 | [wave-3.md](wave-3.md) | Reviewed 2026-12-13, pass |
| wave-4 | [wave-4.md](wave-4.md) | Reviewed 2026-12-14, pass |
| wave-5 | [wave-5.md](wave-5.md) | Reviewed 2026-12-14, pass |
| wave-6 | [wave-6.md](wave-6.md) | Reviewed 2026-12-14, pass (one finding fixed) |
| wave-7 | [wave-7.md](wave-7.md) | Reviewed 2026-12-20, pass (one finding fixed: calendar file lines) |
| wave-8 | [wave-8.md](wave-8.md) | Reviewed 2026-12-21, pass (two findings fixed: row-link test, inspector width) |
| wave-9 | [wave-9.md](wave-9.md) | Reviewed 2026-12-21, pass (one finding fixed: swatch `url(`; README server checks) |
| wave-10 | [wave-10.md](wave-10.md) | Reviewed 2026-12-22, pass (no findings; README: what to pass back after a React action) |
| wave-11 | [wave-11.md](wave-11.md) | Reviewed 2026-12-23, pass (no findings; README: what the server checks for every account form, the same answer for known and unknown addresses) |
| wave-12 | [wave-12.md](wave-12.md) | Reviewed 2026-12-24, pass after one fix (colour slots read own keys only); CSV formula guard, no CSS from data, strict CSP clean |
| wave-13 | [wave-13.md](wave-13.md) | Reviewed 2026-12-25, pass after one fix (search `page` from the URL kept to a real page); README: the server checks the CV's type and size and the honeypot |
| wave-14 | [wave-14.md](wave-14.md) | Reviewed 2026-12-25, pass (no findings above Info; README: FileUpload's native input has no size limit before the script, check on the server) |
