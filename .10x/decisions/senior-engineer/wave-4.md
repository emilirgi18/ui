# Senior Engineer: wave-4

**Date:** 2026-12-14

## Approach per batch
- **T0.1 tokens:** `@layer theme { :root { --ground-brand: var(--color-action); --ground-brand-ink:
  var(--color-action-ink) } }` and the same in the `.dark` block; `.ground-brand` sets the roles
  from them (ADR-014) and `color: var(--color-ink)`, `background-color: var(--color-bg)` so the
  scope paints itself. The `over` tokens go in `@theme static` (light) only: they are the same in
  both modes. The checker pair `['over-ink', ['over-fade'], 4.5, …]` paints over white.
- **T0.2 spike:** a scratch story with a PhotoHero, a tall page and `SiteHeader over`. Check in
  Chromium: `animation-timeline: scroll(root)` with `animation-range: calc(100svh - var(--nav) -
  var(--announce) - 80px) calc(100svh - var(--nav) - var(--announce))`; whether custom properties
  in keyframes switch at 50%; the computed colour of a link at scroll 0, mid and end. Fallback: a
  view timeline on the hero (`view-timeline-name: --hero` on the section, `animation-range: exit`).
- **SignupForm:** `<form action={action} method={method}>` (React 19 takes a function too); the
  button is a child component that reads `useFormStatus()` for `isPending`. TextField gets
  `isInvalid` and the message as its error when `tone="danger"`; a success message sits in a
  `role="status"` region under the row. `labelHidden` passes `aria-label` and drops the visible
  label.
- **VideoFrame:** a `<video preload="none" poster playsInline>`; the overlay `Button` calls
  `play()` and sets `controls`; `loop` adds `muted loop` and an effect that plays only when
  `matchMedia('(prefers-reduced-motion: no-preference)')` matches and no `[data-motion=off]`
  ancestor; a small pause/play toggle bottom-right. `aspect-ratio` from `ratio`.
- **Heroes:** reuse PhotoHero's section classes and `hero-text`; SplitHero's visual in a
  `data-slot="hero-visual"` box `min-h-0 flex-1` with `[&>*]:size-full`; CentredHero's visual box
  clipped by the hero (`overflow-clip`).
- **Header over:** `data-over` on the root; all CSS in site.css under `@media (min-width: 64rem)`
  and `@supports`; the fade as `[data-hero=photo]::before` keyed on `:root:has([data-over])`.
- **AnnouncementBar:** fixed `top-0 h-10 z-50`; `line-clamp-1`; the dismiss `IconButton`. site.css:
  `:root:has([data-slot=announcement-bar]) { --announce: 40px }`; the header `top-(--announce,0px)`.
- **Menu cards:** MenuPanel renders `cards` as a `Grid` of RAC `Link`s (icon, title, line); the
  sheet shows them as rows.
- **Features and quotes:** compose existing pieces; FigureBand as a `<dl>` with the value shown
  first by `flex-col-reverse`; QuoteRow a `<ul>` of `<figure>`s sharing Quote's caption piece.
- **Closing:** `ground="brand"` adds `ground-brand` to the root (it takes precedence over the dark
  footer); `photo` reuses PhotoHero's solid-box classes; `aside` a second column from 1024px.
- **Tricky parts:** the header's token switch (spike); `--announce` reaching every offset (grep
  `--nav` in site.css and SiteHeader); Closing's three props combining.
