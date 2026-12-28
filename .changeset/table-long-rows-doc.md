---
'@emilirgi/ui': patch
---

Table's doc and the README say to build a long table in a client component, its rows from
TableBody's `items`. Rows written in a Server Component stream to the browser in parts, and React
Aria's collection holds only the rows that have arrived: a 51-row table on the docs site lost its
rows after the 33rd and failed to hydrate. Found by the docs site.
