---
'@emilirgi/ui': patch
---

site.css has a `below-header` class: the room under the fixed SiteHeader (and an AnnouncementBar),
plus the gap a hero keeps. `Section`, `PageTop` and the heroes keep that room themselves; a page that
starts with `DocsLayout`, `HelpHome` or `ProductHeader` gives its first block the class, so the
header no longer covers its top. The three parts' docs and the README say so. Found by the docs site.
