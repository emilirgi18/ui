---
'@emilirgi/ui': patch
---

Wizard: after Next, a panel without a heading takes focus itself (with `tabindex="-1"`, out of the
Tab order). Before, focus fell to the page, since the Next button is disabled while `onNext` runs.
Found by the docs site.
