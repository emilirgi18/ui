# DevOps decisions

CI on every pull request and push to main; releases only through Changesets on main, with npm
provenance. Nothing is pushed or published without the owner's go-ahead.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Pipeline ready; first publish waits on the owner's npm and GitHub setup |
| wave-1 | [wave-1.md](wave-1.md) | Shipped in 0.1.0 (manual publish) |
| wave-2 | [wave-2.md](wave-2.md) | Shipped in 0.2.0 through trusted publishing, with provenance |
| wave-3 | [wave-3.md](wave-3.md) | Release path and rollback written 2026-12-13; 0.3.0 waits on the owner |
