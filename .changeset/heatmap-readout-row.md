---
'@emilirgi/ui': patch
---

Heatmap: the readout and its live announcement name the cell's row as well as its column ("2024,
Feb: Difference -21 mm"), so moving down a column reads more than a new number. The heading comes
from a new chart label, `cell` ("{row}, {column}"). CalendarHeatmap, which already names the whole
day, is unchanged. Found by the docs site.
