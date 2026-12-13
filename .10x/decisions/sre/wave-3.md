# SRE: wave-3

**Date:** 2026-12-13

## Targets
Earlier targets hold. New release-blocking budgets: ready-made cards 24 kB (20.85),
PageHeader + SettingsSection + SaveBar 26 kB (22.56). **Watch:** the app frame is 62.81 kB of its
65 kB budget (2.19 kB left) since the strip's tooltip joined it; the next part added to AppShell,
AppHeader or SideNav should be measured before it is built, or the budget raised by decision.

## Runbook additions
- **"The menu folds, then jumps back on reload":** the app keeps the choice in `localStorage` or
  not at all; read it from a cookie on the server and pass `collapsed` (README).
- **"The strip shows no names on hover":** tooltips only turn on in the browser, in the sidebar
  (never the drawer), while the strip shows; a page without `matchMedia` gets none (names stay in
  the links for screen readers).
- **"The fold button is missing":** it shows from 1024px only; from 768 to 1023px the strip is
  fixed and the header's menu button opens the full menu.
- **"SaveBar covers the phone's tab bar":** the page isn't inside an AppShell with `bottomNav`, so
  `--bottom-nav` isn't set; set it on a parent to the bar's height.
- **"A filled card looks lighter than before" (light mode):** by design since 0.3.0; its tint sits
  on `surface` so text keeps 4.5:1.
- **React Aria upgrade:** also rerun `side-nav-strip.test.tsx`: `AnchoredTooltip` provides
  Tooltip's trigger state by hand (a 1.23 workaround); if a release lets a standalone Tooltip work
  with `isOpen`, drop the provider.
