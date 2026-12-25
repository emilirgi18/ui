---
'@emilirgi/ui': patch
---

Before the page's script runs, Tab now enters a radio group on the radio picked at that moment.
`RadioGroup`, `TimeSlots`, `RatingInput` and `ProductHeader`'s options carried the server's choice
as the group's tab stop, so after a visitor picked another radio, Tab came back to one no longer
picked, and an arrow key from there changed their choice. Once the script runs, nothing changes.

`SearchField`'s Clear button and `ComboBox`'s open button are 44px on a touch screen, as
`PasswordField`'s Show button already was; nothing moves with a mouse.
