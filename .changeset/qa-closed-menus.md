---
'@emilirgi/ui': patch
---

A closed `NavMenu` panel draws nothing. React Aria hides a closed panel with
`hidden="until-found"`, which still painted the panel's padding, border and ground: an empty box
under each menu in `NavMenu`, and a doubled line under a closed menu in `SiteHeader`'s phone sheet
and under the bar on a wide screen. `Disclosure`'s `panelClassName` now says to put padding,
borders and grounds on an element inside the panel.
