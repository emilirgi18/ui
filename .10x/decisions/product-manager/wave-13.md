# Product manager: wave-13

**Date:** 2026-12-25 · **Spec:** `.10x/specs/2026-12-25-wave-13-design.md` (approved, "Spec is go")

## Scope
The roadmap's 17 recipe pages, one invented software company's site, in batches R0–R4 (spec §4,
§10). Not in scope: new parts or props, a published Storybook, a copy command, Next.js route files.

## Users
- An app developer who wants a whole page: they open the README's table, copy one file and
  `company.ts`/`shell.tsx` if they want them, and change the words.
- A reviewer of the package: the recipes show the parts working together, before and after the
  script.

## Success
- Each page renders on the server whole, passes the story sweep in both themes, and its forms post
  without a script.
- A copied file needs no import changes.
- The gaps list names what a future part would save.

## Direction (unslop, 2026-12-25)
- **Product:** Fernlow sends invoices and takes bookings for small studios (potters, tutors, yoga
  rooms), so they get paid without chasing.
- **Character:** steady, plain-spoken, a little warm.
- **World:** a studio's front desk: the appointment book, the receipt pad, the cash tin; paper and
  ink.
- **Moments:** the product itself, drawn in code with the package's parts: on About, a day's
  bookings beside a paid invoice in an `AppFrame`; on the pricing calculator, the month's total set
  large on a receipt. Every other screen stays quiet.
- **Signature:** the receipt line, a label, a dotted leader and an amount in tabular figures,
  wherever a sum is worked out (the calculator, the invoice preview on About, the course preview
  on coming soon), nowhere else. As built, the services' prices stay in `Pricing`'s own cards: a
  price list is not a sum (SDE, 2026-12-25).

## Copy rules for every recipe
- Headings name the thing (no greetings, no "Welcome"), no exclamation marks, sentence case, no
  hype words (seamless, unlock, supercharge, magic), no emoji.
- Titles, labels and buttons end without a period; leads and paragraphs are sentences.
- One number format across the site (`€18`, `1,200 bookings`), tabular figures where they line up.
- Proof is sample content: every quote, figure, press mention and customer studio lives in
  `company.ts` under a comment that says to replace it, never to ship it.
