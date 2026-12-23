---
'@emilirgi/ui': patch
---

A choice made before the page's script runs now shows at once and stays when the script arrives.
`Checkbox`, `CheckboxGroup`, `Switch`, `RadioGroup` and `TimeSlots` kept drawing the server's state
until then, so a box ticked while the page loaded looked unticked, and the script then set it back.
A control you hold gets the choice through `onChange`; the React Hook Form adapter passes it to the
form.
