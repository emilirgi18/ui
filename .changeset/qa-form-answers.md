---
'@emilirgi/ui': minor
---

Forms that show your server's answer can be sent again after a failed send.

- `ContactForm` and `SignupForm`: an error from your server now clears once the visitor edits its
  field. Before, it stayed on the field as a browser validation error, and the browser refused
  every later send until the page was reloaded.
- `SignupForm` takes `defaultValue`: pass the address back with a `danger` answer so it stays in
  the field (React empties a form after its action runs).
