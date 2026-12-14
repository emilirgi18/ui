# Senior Engineer: wave-5

**Date:** 2026-12-14

## Approach per batch
- **T0.1 spike:** a scratch story and a jsdom server-render check: render Pricing with `billing` to
  a string, load it in Chromium with script blocked, switch with the keyboard, check the computed
  `display` of both prices; then hydrate and check the radio a visitor changed stays changed.
- **T0.2 spike:** a minimal Gallery in a story: `onClick` on the tile checks `event.button === 0`
  and no `metaKey`, `ctrlKey`, `shiftKey`, `altKey` before `preventDefault()`; RAC
  `ModalOverlay isOpen onOpenChange`; on close, focus `tileRefs[index]` in an effect after the
  overlay unmounts; read `document.activeElement` after closing on a moved index.
- **Pricing:** `PricingProps` becomes a union: without `billing`, `id` optional; with `billing`,
  `id: string` required. Price markup per period: `<span data-slot="plan-price"
  data-period="monthly">`; without `billing` no `data-period` (today's markup exactly). The
  fieldset: `legend className="sr-only"`; each option a `<label>` with `has-checked:` classes from
  SegmentedControl (track `bg-surface-2`, the checked thumb `bg-surface border-line-strong
  shadow-sm`), the input `sr-only` (still focusable), `has-focus-visible:` the ring. site.css:
  `[data-slot='pricing']:has([data-billing='yearly']:checked) [data-period='monthly'],
  [data-slot='pricing']:has([data-billing='monthly']:checked) [data-period='yearly'] { display:
  none }`.
- **One plan:** `plans.length === 1` sets `data-plans="1"`; the `li` gets
  `lg:grid lg:grid-cols-12 lg:gap-x-(--gutter)`; the head, price and button in a `lg:col-span-5`
  column, the features `lg:col-span-6 lg:col-start-7 sm:columns-2`.
- **FAQ:** `layout="columns"`: the wrapper `lg:grid lg:grid-cols-2 lg:gap-x-(--gutter)`, each item
  `flex flex-col gap-3` with its border; `aside`: an outer 12-column grid, items `lg:col-span-8`,
  `<aside data-slot="faq-aside" className="lg:col-span-3 lg:col-start-10 lg:sticky
  lg:top-[calc(var(--nav,72px)+var(--announce,0px)+1.5rem)] self-start">`; inside eight columns
  `rows` uses `lg:grid-cols-8` with question `lg:col-span-3`, answer `lg:col-span-5`.
- **ContactDetails:** `<dl>` with rows `grid gap-1 border-b border-line py-4 sm:grid-cols-[10rem_1fr]`;
  values through `TextLink` (`external` adds `target` and `rel`); `hours` under the list.
- **ContactForm:** `<form action method noValidate={false}>` with forms' `TextField` (`name`,
  `isRequired`, `autoComplete`, `defaultValue`, `isInvalid` and `errorMessage` from `errors`) and
  `TextArea`; a `SubmitButton` child reading `useFormStatus`; refs per field and an effect on
  `errors` focusing the first in field order; `message` in `role="status"` (success) or
  `role="alert"` (danger) under the button, `sr-only` when empty (as SignupForm).
- **NotFound:** `<section className="hero …" data-hero="not-found" data-slot="not-found">` on the
  wrap's grid; `code` in `text-display` `aria-hidden`; `Heading level={1}`; links as a `ul` of
  `TextLink`s ruled like RuledList's rows.
- **LogoRow wall:** `variant="wall"`: `ul` `grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4
  lg:grid-cols-6`, cells without border or ground, hairlines through `border-line` on a 1px grid
  gap over a `bg-line` track (gap-px), so the lines stay on the cells at every width.
- **Bio:** `data-slot="person-bio"` `text-body text-ink`, after the link when linked; spans switch
  to `{ base: 12, sm: 6, lg: 4 }` when `people.some((p) => p.bio)`.
- **Gallery:** `'use client'`; tiles `<a data-slot="gallery-tile">` with `Photo` (`sizes` per
  layout) and a hidden "Open larger"; mosaic: `grid-cols-2 lg:grid-cols-4`, the first
  `col-span-2 lg:row-span-2`, tiles `aspect-[4/3]` and the first `aspect-auto` filling two rows.
  Dialog: `ModalOverlay className="fixed inset-0 z-50 bg-black/95 dark"`; `Modal` full screen;
  `Dialog aria-label={labels.dialog}`; `<img src={full} alt>` `max-h-[calc(100svh-8rem)]
  max-w-full object-contain`; buttons at the sides from 640px and in a bottom bar below; `onKeyDown`
  on the Dialog for ArrowLeft and ArrowRight; the count and the live region. `format(template,
  {index, total})` replaces `{index}` and `{total}`.
- **Motion:** motion.css: `[data-slot='gallery-dialog'][data-entering]` and `[data-exiting]` fade.
  Moving between photos swaps the image without a fade (a fade on every move is motion for its
  own sake); only opening and closing fade. Rest rules as VideoFrame's.

## Tricky parts
- The radio `name` from `id`, and the `:has` rule scoped to its own `[data-slot=pricing]`.
- React Aria's FocusScope restores focus to the tile that opened the dialog; our focus to the last
  shown tile must land after it.
- `useFormStatus` reads the nearest parent form only from a child component.
- Gallery's grid must render identically on the server and the client (no `window` reads in
  render).
