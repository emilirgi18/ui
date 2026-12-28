---
'@emilirgi/ui': patch
---

AppShell keeps the page's state when its `inspector` comes or goes. It wrapped its tree in the
inspector's provider only while an inspector was set, so the tree changed shape and React remounted
the page under it: a selection made by the click that opened the inspector was lost. Found by the
docs site.
