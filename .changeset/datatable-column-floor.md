---
'@emilirgi/ui': patch
---

DataTable with `height` or `resizableColumns`: where React Aria sets the column widths, a column is
at least 128px unless its `minWidth` says otherwise. Before, a phone squeezed the columns to 75px
(64px when resizable), and labels and words ran into the next column. A table too wide for its box
scrolls sideways in it, as a plain table does. In such a column a word too long for its cell now
breaks, and a header label too long for its column ends in an ellipsis beside its sort arrow,
keeping its whole name for a screen reader. A plain Table is unchanged. Found on the docs site's
orders page.
