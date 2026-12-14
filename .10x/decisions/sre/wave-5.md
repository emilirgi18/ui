# SRE: wave-5

**Date:** 2026-12-14

## Targets
Earlier targets hold. `/site` is 49.48 of 52 kB (raised from 45 by the owner for the gallery's
dialog); wave 6 adds to the same entry point, so measure it after each batch, and any further raise
is the owner's call. New release-blocking budgets: Gallery 35 kB (31.45), ContactForm 27 kB (24).
**Watch:** the app frame is still 62.82 of 65 kB, and server-safe page blocks 24.17 of 26.

## Runbook additions
- **"The yearly prices never show" or "both prices show":** the switch needs `site.css` (its rule
  sits outside the layers so utilities can't beat it) and a browser with `:has()` (Baseline since
  December 2023). Without either, both prices show, each with its period. `billing` needs an `id`
  that is unique on the page, because it names the radios.
- **"The gallery opens the image in a new page":** by design when a modifier key is held, or before
  the page's script runs; a plain press opens the dialog.
- **"The gallery's photo is blurry":** `full` is the large image, `src` the tile's; give `full` the
  big file.
- **"Nothing happens after sending the contact form":** ContactForm shows only what the site passes
  back (`message`, `tone`, `errors`, `defaultValues`), usually through `useActionState`.
- **"The visitor's words vanish after a failed send":** pass them back as `defaultValues`. React
  resets the form after an action, and the fields refill from those values.
- **"Spam through the contact form":** the package checks nothing beyond required fields and the
  email format; spam checks and limits belong on the site's server (README).
- **"The logo wall shows lines in empty cells":** it shouldn't; each cell draws its own lines. A
  custom background on the list would show through.
