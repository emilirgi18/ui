# CTO: wave-5

**Date:** 2026-12-14 · **Spec:** `.10x/specs/2026-12-14-wave-5-design.md` (approved)

## Problem
After wave 4 a site built with the package has its first screen, header, features, quotes and
close, but the second ring of pages still gets built by hand: a pricing page with a yearly price,
a contact page with a form, a missing-page screen, a team page with bios, a gallery. Each one built
beside the package drifts from its tokens and misses its checks, and the gallery and the form are
the two places where hand-built code most often breaks keyboard and screen-reader use.

## Build or buy
| Option | Verdict |
|---|---|
| Leave these pages to each site | No. Forms, dialogs and switches are where hand-built code fails accessibility. |
| A lightbox library for the gallery | No. Its markup, focus handling and look sit beside ours; React Aria's Modal already does focus, scroll lock and Escape. |
| A form library for the contact form | No. React 19's form actions and our forms' fields already cover a three-field form. |
| **Variants and new parts in `site`, on what the package already has** | **Yes.** No new dependency; one system, one set of checks. |

## Tech direction
- No new dependencies. The price switch is native radios and CSS (`:has`), no script, like wave 4's
  header. The gallery's dialog is React Aria's Modal, with each tile a real link first.
- The package sends and stores nothing: ContactForm posts to the site's URL or server function,
  as SignupForm does; spam checks stay the site's.
- Looks are props, layouts are parts (ADR-013). ADR-015 records the CSS switch, the link-first
  gallery and ContactForm's answer and error contract.
- Every new behaviour sits behind a prop or a new part: an upgrade with no code change renders
  the same.

## Cost and opportunity
- Wave 5 is 11 items, about half of wave 4: three days in half-day tasks.
- Released with waves 4 and 6 as 0.4.0 (owner's plan); merged and pushed with its own checks.

## Risks owned here
- **The `/site` budget.** 37.43 of 45 kB with two client parts coming and wave 6 after. Measured
  per batch; raising the limit is the owner's decision, brought with the numbers.
- **Accepting form data.** The first part that takes free text from visitors. The package renders
  and posts; validation, storage and spam control are the site's, and the README says so.
