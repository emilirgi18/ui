---
'@emilirgi/ui': patch
---

BottomNav and PageHeader mark the right item in an app that routes by hash: a `currentHref` of
`#/orders/123` is read as the path `/orders/123`, and items' hrefs as `#/orders`. Before, everything
after `#` was dropped, so every hash route marked the first item (Home, All). Found by the docs site.
