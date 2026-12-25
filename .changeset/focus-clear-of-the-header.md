---
'@emilirgi/ui': patch
---

With `SiteHeader` on the page, whatever the browser scrolls to stops clear of the fixed header: a
control reached with Shift+Tab, an anchor jump, a field an error links to (WCAG 2.4.11). Before,
only headings in `Prose`, `FAQ` and `Changelog` left that room, and a button reached from the footer
with Shift+Tab could sit wholly under the header. Headings land where they did, 1.5rem under the
header; `Changelog` no longer counts an `AnnouncementBar` twice. A page with a fixed header of its
own sets `scroll-padding-top` on `:root`.
