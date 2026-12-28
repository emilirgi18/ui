---
'@emilirgi/ui': patch
---

`AnnouncementBar` puts room between its text and its link again ("company. See the code", not
"company.See the code"). Since 0.5.1 cut only the text, the space ending it fell at the end of a
line that does not wrap, where a browser gives a space no width; a gap now holds them apart, and
the space stays in the words.
