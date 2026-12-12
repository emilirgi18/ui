# DevOps decisions

CI on every pull request and push to main; releases only through Changesets on main, with npm
provenance. Nothing is pushed or published without the owner's go-ahead.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Pipeline ready; first publish waits on the owner's npm and GitHub setup |
| wave-1 | [wave-1.md](wave-1.md) | Ready; ships as part of 0.1.0 when the owner merges and publishes |
