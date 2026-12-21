---
'@emilirgi/ui': patch
---

Text typed before the page's script runs stays when it arrives. React keeps it in the page while it
hydrates, but the fields' next render wrote their own value back, so `ContactForm`, `SignupForm` and
`Booking` lost a name, an address or a message typed while the page loaded. Fixed in `TextField`,
`TextArea`, `SearchField`, `NumberField` and `ColorField`: a field you control gets the text through
`onChange`, and the React Hook Form adapter passes it to the form. A `TextArea` that starts with text
still gets that text back (React writes it as it hydrates).
