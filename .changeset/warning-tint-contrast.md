---
'@emilirgi/ui': patch
---

Alert, Callout and StatusBoard: the warning tint is 8%, as the other tones are. In dark mode the
secondary text on the 10% tint measured 4.46:1, under 4.5:1. `ui-contrast` now also checks text and
secondary text on every status tint, over both grounds, so a theme whose tints fail is caught. Found
by the docs site.
