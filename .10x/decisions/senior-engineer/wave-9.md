# Senior Engineer: wave-9

**Date:** 2026-12-21

## Approach per task
- **Prices (`prices.tsx`):** `Price({ price, was, labels })` renders `<span>` with an `sr-only`
  "Now" when `was` is given, then `<s>` with an `sr-only` "Was" before it. Reading order "Was €30.00,
  now €24.00" (the old price first in the DOM, drawn after by `order` in flex). `tabular-nums`.
- **Rating:** five inline SVG stars `aria-hidden`, each `data-fill="full|half|empty"` from
  `Math.round(value * 2) / 2`; the half star uses a second path clipped in the SVG itself (no
  inline style). The sentence from `labels.full` with `{value}` (one decimal, `Intl.NumberFormat`),
  `{count}` and `{source}`; `href` wraps the sentence. `size="small"`: "4.6 (128)" visible, the
  sentence `sr-only`. Types make `count` and `source` required.
- **RatingInput:** our RadioGroup with `orientation="horizontal"`, five Radios rendering a star
  each, `aria-label` "{n} stars" from `labels`; the fill up to the hovered or focused star from
  React Aria's `isHovered`/`isFocusVisible` render props held in group state; the chosen value in
  words beside. 44px each on coarse pointers (`pointer-coarse:` variant).
- **ProductCard:** `<article>` inside an `li`; the name in an `h{titleLevel}` wrapping the only
  link, stretched over the card with `after:absolute after:inset-0`; Badge, Price, Rating (small)
  and swatch dots (`aria-hidden`) with a visible "{count} colours". Photo via `Photo` with
  `sizes` for 2/3/4 columns.
- **PriceList:** a `section` per entry with its heading; a `dl` of items (name in `dt`, price and
  details in `dd`), so name and price pair for screen readers; marks as `<span>` short letters with
  an `sr-only` label; the key as a `dl` under the list.
- **OrderSummary:** `dl` rows, the total row bold and separated; the code form a `<form>` with our
  TextField-look input (plain, server-safe: `input` + `label`) and Button; its `message` in a
  `role="status"` or `role="alert"`.
- **CartLink and `end`:** CartLink an `a` with the cart icon (`lib/icons`), the badge `aria-hidden`
  and the name "Cart, {count} items" as its text in `sr-only`. SiteHeader renders `end` after the
  action in the desktop bar and before the menu button in the phone bar (one element, placed by
  `order`, not rendered twice).
- **AppFrame phone:** a branch on `device`; rounded 2rem outline, a slim bar, `aspect` from the
  child; the browser branch untouched.
- **ScrollRow:** a `div role="region" aria-label tabIndex={0}` with `overflow-x-auto`,
  `snap-x snap-mandatory`, children in a `ul`; buttons scroll by `clientWidth` with
  `scrollBy({ behavior })` (`auto` under reduced motion); `scroll` and `ResizeObserver` update the
  ends (`scrollLeft` against `scrollWidth - clientWidth`, with a 1px tolerance, RTL by absolute
  value); buttons rendered only when `useHydrated()` and overflowing.
- **BeforeAfter:** a box with the before Photo, the after Photo absolutely over it with
  `clip-path: inset(0 0 0 var(--split))`, our Slider's track stretched over the box (its label
  `sr-only`), `--split` set from the value on the box's `style`. `touch-action: pan-y` on the track;
  a click anywhere moves the value (React Aria's track press). Value text via `getValueLabel`.
- **Locations:** reuse Hours' minute clock (`useMinute` moved to a shared spot if needed) and
  `statusAt`; today's ranges from `rangesOn`; the status only when hydrated and `showStatus`.
- **photo-dialog.tsx:** move Gallery's `ModalOverlay` block and its labels unchanged; Gallery
  imports it; Gallery's tests and geometry prove it identical.
- **product-options.ts:** pure functions: `chosenVariant(variants, chosen)`, `isAvailable(variants,
  chosen, name, value)`, `moveTo(variants, chosen, name, value)` (keeps the new value, takes the
  first variant with it, returns the new choices and which options moved), `photosFor(photos,
  chosen)`. Unit tested apart from React.
- **ProductHeader:** state `chosen` and `quantity`; each option our RadioGroup with `name`; swatch
  radios draw the colour with a `ring` and a visible label; "Not available" and "Sold out" as text
  in the radio's label. Hidden inputs `product` and `variant` (variant only when hydrated). Quantity
  our NumberField (or the T0.1 fallback). The form shape shared with ContactForm (status region,
  alert); `useFormStatus` for "Adding…". The status line for moved options is a separate
  `role="status"` that clears after it is read.
- **Cart:** one `<form>`; each line hidden `line` plus NumberField `name="quantity"`; Remove a submit
  button `name="remove" value={id}`; "Update cart" `name="intent" value="update"`. With a function
  `action` and hydrated: on change, a 600 ms timer calls `form.requestSubmit(updateButton)`; the
  button stays in the DOM with `hidden`, so as the submitter it still adds `intent` (checked in
  T0.3). Remove stores the removed id and index; an effect on `lines` moves focus when the id is
  gone.
