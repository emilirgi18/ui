---
'@emilirgi/ui': patch
---

DataTable: a resizable column's handle is named from `labels.resizer` ("Width"), so a screen reader
hears "Width Customer" on the handle and "Customer Width" in the header, in the app's language.
Before, both carried React Aria's own word, "Resizer". Found by the docs site.
