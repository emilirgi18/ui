# Staff Engineer: wave-9

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-9-design.md` · **ADR:** ADR-020

## Patterns
- One component per file in `src/site/`: `Rating.tsx` (with RatingInput), `ProductCard.tsx` (with
  ProductGrid), `ProductHeader.tsx`, `product-options.ts` (pure: the chosen variant, "Not
  available", moving to the first combination, photos for a value), `Cart.tsx`, `OrderSummary.tsx`,
  `CartLink.tsx`, `PriceList.tsx`, `Locations.tsx`, `ScrollRow.tsx`, `BeforeAfter.tsx`,
  `photo-dialog.tsx` (moved from Gallery), `prices.tsx` (the shared price with "Was" and "Now").
  No file name differs from another only by case (the case-clash guard checks `dist`).
- Exports from `src/site/index.ts` after OpenRoles, with their types.
- Tests in `src/site/`: `site-rating.test.tsx`, `site-products.test.tsx`, `product-options.test.ts`,
  `site-product-header.test.tsx`, `site-cart.test.tsx` (Cart, OrderSummary, CartLink),
  `site-places.test.tsx` (PriceList, Locations), `site-scroll-row.test.tsx`,
  `site-before-after.test.tsx`; SiteHeader's `end` in `site-header-variants.test.tsx`; AppFrame's
  phone in `site-wave1.test.tsx` beside AppFrame's tests; a `wave9` block in `server-render.test.tsx`
  with `evil` links.
- Stories: `Shop.stories.tsx` ("Site/Shop": the grid, the product page, the cart, the summary, the
  header with a cart), `Places.stories.tsx` ("Site/Places": the menu, the salon's price list,
  locations), `Media.stories.tsx` ("Site/Photo rows and before and after", and AppFrame's phone).
- Props follow the existing site parts: `titleLevel` (2, 3 or 4) for lists of titled items,
  `labels` objects of plain strings, `className` last; counts as `{ one, other }` with `{count}`,
  filled with `Intl.PluralRules` and `Intl.NumberFormat`, as OpenRoles does.

## Cross-cutting
- **Forms:** one shared shape with ContactForm (`action`, `method`, `formFields`, `message`, `tone`);
  the status region and the alert reuse ContactForm's markup; `useFormStatus` drives "Adding…".
- **Before the script:** `useHydrated` gates what changes after hydration (ScrollRow's buttons,
  Cart's auto-post and the hidden "Update cart", Locations' status); the server HTML never claims
  what only the browser knows.
- **Links:** every `href` and `mapUrl` through `safeHref`.
- **Hidden text:** `sr-only` spans for "Was", "Now", the marks' labels and the rating sentence in
  `size="small"`; never `aria-label` on a non-interactive element.
- **CSP:** the only new inline style is BeforeAfter's `--split` (plus the Slider thumb's position
  React Aria already writes); stars by class; the README's list adds BeforeAfter.
- **Motion:** card lift and photo zoom from the existing motion utilities, off under reduced
  motion; ScrollRow jumps under reduced motion.
- **Story data:** invented shops and places; towns and districts only, no house numbers; contacts on
  `.example`; no phone numbers; prices in euros as strings; photos from the existing story set.
