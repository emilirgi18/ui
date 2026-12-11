# Security: ui-package

**Date:** 2026-12-12 · **Review:** [../../reviews/2026-12-12-security-review.md](../../reviews/2026-12-12-security-review.md)

## Threat model
A public UI library. It holds no data and makes no requests, so the risks are:
1. **Supply chain**: a compromised dependency, GitHub Action or npm credential publishes a bad version
   that every consumer installs.
2. **What ships**: secrets, private details or local paths in the tarball.
3. **Injection in consumers**: components rendering untrusted strings as HTML or URLs.
4. **Consumer policies**: components that need a CSP to be loosened.

## Decisions
- Runtime dependencies: four (React Aria Components ~1.23, cva, clsx, tailwind-merge). React Aria is
  pinned to a minor (`~`); Dependabot groups its updates.
- Actions pinned to commit SHAs; the release job alone has write and id-token permissions, and runs
  only on pushes to main. CI on pull requests has read-only permissions and no secrets.
- Publishing: provenance on (`publishConfig.provenance`). The first publish uses `NPM_TOKEN`; the
  owner should make it a granular token for `@emilirgi/ui` only, with 2FA on the account, then move to
  npm trusted publishing (OIDC) and delete the token.
- No `dangerouslySetInnerHTML`, `eval` or network access in the package. Text and toast content are
  React nodes. External links get `rel="noopener noreferrer"`. URLs are passed through: React 19
  blocks `javascript:` URLs; consumers validate URLs that come from their users.
- CSP: `style` attributes on Section, Photo and ProgressBar need `style-src 'unsafe-inline'`
  (documented in the README).
- The `ui-contrast` CLI reads only the files named on its command line and writes nothing.
