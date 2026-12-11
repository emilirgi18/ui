# DevOps decisions

CI on every pull request and push to main; releases only through Changesets on main, with npm
provenance. Nothing is pushed or published without the owner's go-ahead.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Pipeline ready; first publish waits on the owner's npm and GitHub setup |
