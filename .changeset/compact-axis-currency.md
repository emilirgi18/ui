---
'@emilirgi/ui': patch
---

Chart axes: a compact axis (from 10,000) sets `minimumFractionDigits: 0` beside its maximum of 1. A
currency's own minimum of 2 was capped to 1 on Node ("€200.0K") and dropped in Chromium ("€200K"),
so a server-rendered chart's ticks differed from the browser's and React threw #418; an app's own
minimum above 1 no longer throws. Found by the docs site.
