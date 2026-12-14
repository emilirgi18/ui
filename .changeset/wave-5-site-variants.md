---
'@emilirgi/ui': minor
---

Wave 5: prices, photos and contact for marketing pages. Every default keeps today's look.

- `Pricing billing` adds a Monthly and Yearly switch (two radios and a CSS rule, no script) and a
  plan's `yearly` price and link; one plan spans the width with its features in two columns.
- `FAQ layout="columns"` and `aside` (a box beside the questions that stays in view).
- `LogoRow variant="wall"` for up to 24 logos split by hairlines; `PeopleRow` takes a `bio` for
  each person.
- New `Gallery` (`grid` or `mosaic`): each photo a link to its full image, opening large in a dark
  dialog with previous, next, the arrow keys and a count.
- New `ContactDetails` (the ways to reach you), `ContactForm` (name, email and message to your URL or
  server function, showing your answer, errors and the values typed) and `NotFound` (a missing
  page in one screen).
- The `/site` size budget goes from 45 to 52 kB for the gallery's dialog; `Gallery` and
  `ContactForm` have their own lines.
