# DevOps decisions

CI on every pull request and push to main; releases only through Changesets on main, with npm
provenance. Nothing is pushed or published without the owner's go-ahead.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Pipeline ready; first publish waits on the owner's npm and GitHub setup |
| wave-1 | [wave-1.md](wave-1.md) | Shipped in 0.1.0 (manual publish) |
| wave-2 | [wave-2.md](wave-2.md) | Shipped in 0.2.0 through trusted publishing, with provenance |
| wave-3 | [wave-3.md](wave-3.md) | Shipped in 0.3.0 through trusted publishing, with provenance |
| wave-4 | [wave-4.md](wave-4.md) | Built and verified; ships in 0.4.0 after wave 6 |
| wave-5 | [wave-5.md](wave-5.md) | Built and verified; ships in 0.4.0 after wave 6 |
| wave-6 | [wave-6.md](wave-6.md) | Built and verified; ships in 0.4.0 with waves 4 and 5 |
| wave-7 | [wave-7.md](wave-7.md) | Built and verified; ships in 0.5.0 on the owner's word |
| wave-9 | [wave-9.md](wave-9.md) | Built, verified, merged and pushed 2026-12-21; ships in 0.5.0 with waves 7 and 8 |
| wave-14 | [wave-14.md](wave-14.md) | Built, verified, merged and pushed 2026-12-25 with the radio and touch fix; ships in 0.5.0 with waves 7–13 |
