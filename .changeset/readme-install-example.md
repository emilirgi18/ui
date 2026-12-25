---
'@emilirgi/ui': patch
---

README: the install example's form is a `Stack` (its button no longer touches the field) and stops
the browser's own submit, so sending closes the dialog in place instead of reloading the page and
losing focus. Found by the docs site's install test on 0.5.0.
