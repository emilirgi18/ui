# Handoff

**From:** DevOps and SRE (Phase 6) · **To:** the owner

- **Publish:** follow "Owner setup" in `decisions/devops/ui-package.md` (npm org and token, GitHub
  repository and secret, push, merge "Version packages").
- **Portfolio:** branch `feat/ui-package` in vercel-web-revamped; switch it from the vendored tarball
  to `^0.1.0` once published, gate, merge.
- **Runbook:** `decisions/sre/ui-package.md`. Release how-to: `decisions/devops/ui-package.md`.
- **Next work, when wanted:** slot class props on the site sections (so kit-bound sites can use them
  whole), Firefox/WebKit and screen-reader passes, install test in CI, Storybook hosting.
