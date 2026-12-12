---
'@emilirgi/ui': patch
---

Focus rings draw again. Under Tailwind v4, `outline-none` sets the outline style to `none` and
`outline-2` keeps it, so the keyboard focus ring and the focused input's outline were invisible on
every control. `focusRing` and `inputStyles` now set `outline-solid` with the ring.
