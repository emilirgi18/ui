# DBA: wave-5

**Date:** 2026-12-14

Not applicable: the package has no data layer. ContactForm posts to the page's URL or calls its
server function and keeps nothing; the answer comes back through `message`, `tone`, `errors` and
`defaultValues`. The price switch keeps no state (two radios); the gallery remembers only which
photo is shown, in memory, while the dialog is open.
