# Staff Engineer: wave-5

**Date:** 2026-12-14

## Patterns (as before)
- One component per file in `src/site`. Tests per group: `site-pricing.test.tsx` (Pricing and FAQ),
  `site-contact.test.tsx` (ContactDetails, ContactForm, NotFound, the newsletter band),
  `site-people.test.tsx` (LogoRow wall, bios, Gallery). Stories: `Pricing.stories.tsx` ("Site/Pricing
  and FAQ"), `Contact.stories.tsx` ("Site/Contact and 404"), `People.stories.tsx` ("Site/Logos,
  people and gallery"); every variant in both themes.
- `data-slot` names: `pricing-billing`, `plan-price` (with `data-period`), `faq` with `data-layout`,
  `faq-aside`, `contact-details`, `contact-form`, `not-found` (on the hero), `gallery`,
  `gallery-tile`, `gallery-dialog`, `person-bio`.
- Look attributes: `data-layout` (FAQ, Gallery), `data-variant` (LogoRow), `data-plans="1"` on a
  one-plan Pricing.
- Every default string a prop with an English default; strings into client parts are plain strings
  or `{index}` / `{total}` templates.
- Defaults are today's looks; every existing story keeps its geometry (QA checks against `main` at
  `1d503f0`).
- Story data: invented names, towns only, `.example` addresses and domains, a phone number in a
  reserved fictional range, images from the existing story assets.

## Cross-cutting
- **Contrast:** no new tokens; the gallery's dialog uses `.dark`'s pairs on its near-black ground.
- **Focus rings:** `focusRing` on every new control; on the radio labels through
  `has-focus-visible`; the dialog's buttons in the dark scope's ring.
- **Motion:** the gallery's fades in motion.css, resting under reduced motion and
  `data-motion="off"`; tiles use the existing photo hover.
- **Server render:** every new part in `server-render.test.tsx` with `javascript:` fed to each URL
  prop; no new inline styles.
- **Links:** React Aria `Link`, `TextLink` or a plain `<a>` (React guards `href`); external links
  `rel="noopener noreferrer"`.
- **Forms:** forms' fields (labels, `FieldError`, `aria-describedby`), `useFormStatus` for pending,
  the site's answer in a live region; as SignupForm.
