---
'@emilirgi/ui': patch
---

Charts: a horizontal chart's value axis no longer runs its words together on a narrow screen. Once
the width is measured, the words that would touch are dropped, keeping the first and the last (the
grid lines stay); when even those two would touch, only the last stays. Before, the floor of two
ticks still gave three ("0 2,000 4,000" in a 390px funnel). Found by the docs site.
