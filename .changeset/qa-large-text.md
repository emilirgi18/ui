---
'@emilirgi/ui': patch
---

Text at 200% and wider text spacing (WCAG 1.4.4, 1.4.12) no longer push words out of their box.

- On a wide screen a section, a `Closing` and a hero keep their one or two screens and grow only when
  their words need more; before, the words ran over the next section.
- A hero's picture (`CentredHero`, `SplitHero`, a post's or a case's cover) fills the room the words
  leave and never makes the hero taller.
- `SegmentedControl` and underline `Tabs` take a second row rather than run past a phone's edge;
  segments grow with their text.
- A `DropdownMenu` is at most the screen's width less its margins.
