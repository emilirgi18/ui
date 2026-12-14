# Architect: wave-5

**Date:** 2026-12-14 · **ADR:** ADR-015 · **Spec:** `specs/2026-12-14-wave-5-design.md`

## Components and boundaries
- **All in `site`** (`@emilirgi/ui/site`); ContactForm uses forms' `TextField` and `TextArea`,
  Gallery uses React Aria's ModalOverlay, Modal and Dialog: no new edge. Nothing imports `site`.
- **New parts:** `ContactDetails`, `ContactForm`, `NotFound`, `Gallery`. Server-safe:
  ContactDetails, NotFound. Client: ContactForm, Gallery.
- **New props on existing parts:** `Pricing` `id` and `billing`, `PricingPlan.yearly`, one-plan
  layout; `FAQ` `layout` and `aside`; `LogoRow` `variant`; `Person.bio`. All stay server-safe.
- **No new part for the newsletter band:** ActionBand with SignupForm in `actions`.
- **CSS:** site.css gets the price switch's period rules; motion.css the gallery's fades and their
  rest rules. No new tokens.

## Geometry (site.css's one-screen system)
- **Pricing, FAQ, ContactDetails with ContactForm, LogoRow, PeopleRow, Gallery:** blocks inside a
  Section, on the columns. The one-plan card spans the wrap (5 and 6 columns inside it from 1024).
- **FAQ with an aside:** a 12-column grid; the items on 8, the aside on 3 from column 10, sticky at
  `calc(var(--nav) + var(--announce, 0px) + 1.5rem)`.
- **NotFound:** a `section.hero` (one screen, `data-hero="not-found"`), so it takes the heroes'
  top padding under the header and the announcement bar.
- **The gallery's dialog:** fixed, full screen, outside the page's geometry.

## Data flow
- **Price switch:** none in React; the checked radio is the state, read by CSS.
- **ContactForm:** the site passes `action`; the form posts FormData; the site passes back
  `message`, `tone`, `errors`, `defaultValues`. Pending from `useFormStatus`. No form state held.
- **Gallery:** local state only: open, the shown index. Tiles' refs for focus on close.

## Failure modes
| Failure | Behaviour |
|---|---|
| No `:has()` | Both prices show, each with its period |
| No script | Pricing's switch works; gallery tiles open their images; both forms with a URL post; NotFound and ContactDetails read |
| A full image fails to load | The dialog shows the image's alt text and the controls still work |
| `billing` without `yearly` on a plan | That plan shows the same price under both periods |
| Two Pricing blocks with the same `id` | Their switches share a group; the README and the prop doc say `id` must be unique |
| More than 24 logos in the wall | Rendered; the docs say up to 24 |
