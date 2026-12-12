# Security: wave-1

**Date:** 2026-12-12 · **Verdict:** Pass after one fix (review: `reviews/2026-12-12-wave-1-security-review.md`)

## Threat model
The package runs in the consumer's page and holds no data, secrets or network access. What reaches it
is the app's props: labels, nodes and, new in wave 1, many link targets from data (SideNav items,
menu panels, footer columns, the visit block's directions). The questions: can a link target from
data run script, can new listeners outlive their component or leak across pages, and what does a
strict CSP have to allow.

## Decisions
- **Link targets from data:** React's `javascript:` block is not enough on its own. React Aria's rows
  (`NavigationTreeItem`, table `Row`) write `href` into `data-href` and open it by clicking a link
  they build in the DOM, out of React's reach. Shown in a real browser: a click delivered to a
  SideNav row (as a screen reader's virtual click is) ran a `javascript:` URL. Fixed: `safeHref`
  (`src/lib/safe-href.ts`, React's own test and stand-in) on every href we pass to such a row
  (SideNav, Table `Row`). React Aria's other link-bearing items (menu items, tabs, list box items,
  Link) render a real `<a>` through React and stay covered by React. `TagGroup` and `GridList`,
  the other two users of `data-href`, are not in the package.
- **Other schemes** (`data:`, `vbscript:`) pass through, as in React: browsers refuse top-level
  `data:` navigation, `vbscript:` is dead. The README asks apps to check user-supplied links.
- **New tabs:** every `external` link carries `rel="noopener noreferrer"` (SiteHeader menus, footer,
  ButtonLink in the visit block).
- **Listeners:** NavMenu's capture-phase `pointerdown`, SiteHeader's `keydown` and `resize`,
  AppShell's media-query listener and TruncatedCell's ResizeObserver are all removed in their
  effect cleanups; NavMenu clears its hover timers on unmount.
- **CSP:** server HTML carries three inline style properties (`--tree-item-level`,
  `--table-row-level`, `display`), pinned by `server-render.test.tsx` and named in the README.
  Disclosure's height is set from script, which CSP allows.
- **Dependencies:** wave 1 adds none; `npm audit --omit=dev`: 0 vulnerabilities.
- **Publishing credentials (ADR-011):** trusted publishing replaces `NPM_TOKEN`; once one release has
  gone out that way the secret and its npm token are deleted. This closes v1 finding 4.
