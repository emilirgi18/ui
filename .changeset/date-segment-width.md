---
'@emilirgi/ui': patch
---

DateField, TimeField and the date pickers: each segment is at least 24px wide, its digits centred.
A one-digit hour was 13px wide, under WCAG 2.2's 24px target size (2.5.8). Found by the docs site.
