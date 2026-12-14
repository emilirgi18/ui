# Architect: wave-4

**Date:** 2026-12-14 · **ADR:** ADR-014 · **Spec:** `specs/2026-12-14-wave-4-design.md`

## Components and boundaries
- **All in `site`** (`@emilirgi/ui/site`); `site` already imports every app folder, so SignupForm
  uses forms' `TextField` with no new edge. Nothing imports `site`.
- **New parts:** `SplitHero`, `CentredHero`, `SignupForm`, `VideoFrame`, `AnnouncementBar`,
  `FeatureRows`, `FigureBand`, `QuoteRow`, `ActionBand`. Server-safe: SplitHero, CentredHero,
  FeatureRows, FigureBand, QuoteRow, ActionBand (check-dist decides AnnouncementBar).
- **New props on existing parts:** `PhotoHero calm="centre"`, `SiteHeader over`,
  `NavItemMenu.cards`, `FeatureGrid layout="list"`, `SectionHead align`, `Steps variant`, `Quote
  variant` and `logo`, `Closing ground`, `photo` and `aside`, `SiteFooter variant="minimal"` with
  `links`.
- **CSS:** `tokens.css` gets `.ground-brand`, the captured `--ground-brand` pair and the two `over`
  tokens; `site.css` gets the header's scroll-driven switch, the fade, `--announce` and the new
  heroes' geometry; motion.css gets VideoFrame's rest rule.

## Geometry (site.css's one-screen system)
- **Heroes:** `section.hero` (100svh, its own top padding under the header). SplitHero: twelve
  columns, words on 6, picture on 6 filling the hero's height under the header; under 1024 the
  words first and the picture takes the rest of the screen; under 640 the picture is a band of
  `--photo` height, as PhotoHero's. CentredHero: words on 8 columns centred; without a visual they
  centre vertically; with one, the words sit at the top and the visual fills the rest and is cut
  by the hero's bottom edge (`overflow: clip`).
- **FeatureRows:** inside a `Section screens={2}`, rows share the height (each `flex-1 min-h-0`,
  the picture `object-cover`); stacked rows grow under 1280 as sections already do.
- **FigureBand, QuoteRow, ActionBand:** blocks inside a Section, on the columns.
- **Closing photo:** the upper part of the closing screen is the photo (absolute, behind), the
  words in a solid box as PhotoHero's; the directory below on the page ground.

## Data flow
- **SignupForm:** the app passes `action` (URL or function) and gets `FormData`; the app passes
  `message` and `tone` back; pending from `useFormStatus`. The package holds no form state.
- **AnnouncementBar:** presence sets `--announce` (CSS); `onDismiss` hands the choice to the app.
- **The header:** no state added; `data-over` plus CSS.
- **VideoFrame:** local state only (playing, paused).

## Failure modes
| Failure | Behaviour |
|---|---|
| No scroll-driven animations, or no photo hero, or under 1024px | The header is solid, as today |
| A light brand colour with dark ink | The scope swaps correctly (it reads `action-ink`); contrast is the brand's main-button pair |
| A long announcement | Clamped to one line; the full text is in the DOM for screen readers |
| No script | Heroes, features, quotes, closing and the header render and read; SignupForm with a URL posts; VideoFrame shows its poster |
| The video fails to load | The poster stays; the browser's controls show its error |
| `Closing photo` with `ground="brand"` | Brand wins; a development warning |
