---
'@emilirgi/ui': minor
---

Wave 9: shop and places, in `@emilirgi/ui/site`. Parts for a shop's pages, a cafe's menu, a
salon's prices, places to visit, photo rows and before-and-after photos. An app that upgrades and
changes nothing looks and works the same.

- Shop: `ProductGrid` and `ProductCard`, `ProductHeader` (photos, options, variants and Add to
  cart), `Cart`, `OrderSummary` and `CartLink`. Prices and totals are your strings; the package
  keeps no cart and adds nothing up. The forms post fixed field names (`product`, `variant`, each
  option, `quantity`; `line` and `quantity` pairs, `intent`, `remove`; `code`) to your URL or server
  function, with your `formFields`. They work before the page's script runs. Options are never
  disabled: "Not available" moves the other options to a combination that exists. With a function
  action the cart posts a changed quantity by itself after a pause.
- `Price` ("Was €30.00, now €24.00"), `Rating` (stars with the number of reviews and where they
  are) and `RatingInput` (five star radios for a review form).
- Places: `PriceList` (a menu or a price list with marks and their key) and `Locations` (places
  with today's hours, "Open now" in each place's zone, and directions to your map link).
- Photos: `ScrollRow` (a row the visitor scrolls, with Previous and Next) and `BeforeAfter` (two
  photos split by a divider; the page still scrolls over it on a phone).
- `SiteHeader` takes `end`, for a `CartLink`, kept in the bar on phones. A long brand name now wraps
  instead of running under the buttons on a narrow screen.
- `AppFrame` takes `device="phone"`.
- `/site` grows from about 79 kB to 97 kB (brotli): the shop parts use the form fields' number
  parsing and the radios. Pages that import only the parts they use pay for those.
- What a visitor chooses or types before the page's script runs is kept when it arrives
  (ProductHeader's options and quantity, Cart's quantities, RatingInput's stars), and the choice and
  the focus ring show before then. A swatch colour with `url(` is drawn empty, so it fetches nothing.
  Names with `$` go into labels as written, the inspector's resize handle included.
- Content security policy: `BeforeAfter` writes `--split` and `touch-action`, and the new radios
  have React Aria's hidden inputs (the README lists them).
