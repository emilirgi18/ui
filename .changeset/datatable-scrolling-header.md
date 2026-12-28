---
'@emilirgi/ui': patch
---

DataTable with `height`: the header that stays on top is solid, so the rows no longer show through
it as they scroll under, and its labels sit in the middle of the row with the line under them, as
in a table without `height`. Before, the header's ground and line were a 1px strip above the labels,
and the labels sat at the top. A Table in a React Aria Virtualizer gets the same: TableHeader fills
its box and Column centres its label. Found on the docs site's orders page.
