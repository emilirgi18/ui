---
'@emilirgi/ui': patch
---

A field's error follows the typing once it is shown: TextField, TextArea, PasswordField,
OneTimeCode, ColorField, SearchField, SignupForm and InviteForm re-check the value on each keystroke
while they show an error, so it goes as soon as the value passes. Before, it went only when the field
was left: a press on Send left it, the button moved up before the press ended, and the first click
did nothing (ContactForm, the sign-in and sign-up forms, InviteForm, Booking). Found by the docs
site.
