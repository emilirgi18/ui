# SRE: wave-2

**Date:** 2026-12-12

## Targets
Earlier targets hold. New release-blocking budgets: ComboBox + NumberField + Slider 80 kB (70.6),
CommandPalette 60 kB (52.1), server-safe blocks 26 kB (22.5).

## Runbook additions
- **"Ctrl K does nothing":** a `shortcut={null}`, focus inside another dialog (by design), or no
  palette mounted on that page. Non-Latin layouts match the physical key since `e00d772`.
- **"The action bar never shows / never hides":** it shows when `watch` matches nothing, is invalid,
  or the browser has no IntersectionObserver; it hides only while a watched element is on screen,
  and never from 768px up.
- **"Hours shows no open/closed line":** the `timeZone` is unknown to `Intl` (no throw by design),
  or the page has not run yet (server HTML has no status line).
- **"Checkboxes or sliders show a stray input":** the page's CSP blocks inline style attributes;
  see the README's CSP section.
- **React Aria upgrade:** also read the changelog for Autocomplete, Slider, TagGroup (`data-href`)
  and ToggleButtonGroup; the server-render test pins their inline styles.
