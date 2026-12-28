---
'@emilirgi/ui': patch
---

Inside `Prose`, a `DescriptionList`'s terms and values take Prose's look again: they hold the page's
own text, so they carry `data-prose-text`. In 0.6.0 the code and links in them lost Prose's style
(the docs site's props tables showed their names and types as plain, larger monospace).
