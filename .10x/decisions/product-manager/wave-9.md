# Product Manager: wave-9

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-9-design.md` (approved 2026-12-21)

## Users
1. **A developer building a shop's or a place's site** on any backend (a hosted shop's API, their
   own server, a server function): wants parts that take the strings their backend already formats,
   post plain forms with documented field names, and render on the server.
2. **Shoppers and visitors:** on phones first; keyboard, screen-reader, touch and low-vision users
   who need to hear a reduced price, choose a colour by its name, change a quantity with a named
   stepper, keep their place after removing a line, and scroll a page past a before/after photo.

## User stories
- As a developer, I list 24 products with their photos, prices, sale prices and ratings in a grid
  that needs no script.
- As a developer, I build a product page whose options switch the price, the stock line and the
  photos, and whose Add to cart posts `product`, `variant`, the options and `quantity` to my action.
- As a developer, I render the cart from my server's lines and read `formData.getAll('line')` and
  `getAll('quantity')` to update it; Remove posts `remove`.
- As a developer, I show my backend's totals, a discount code field and a checkout link beside the
  cart, and the same summary on the thank-you page.
- As a developer, I put a cart link with the count in SiteHeader.
- As a café, I publish my menu with vegan and gluten-free marks and a key; as a salon, my price
  list with durations.
- As a chain, I list my four locations with "Open now", their hours today and directions.
- As a developer, I collect a star rating in my review form.
- As a renovation firm, I show a kitchen before and after.
- As a shopper with a screen reader, I hear "Was €30.00, now €24.00" and "Colour: Sage".
- As a keyboard user, I choose an option that doesn't exist with my size and I'm told the size
  changed, instead of being stuck.
- As a phone user, I scroll past the before/after slider with a vertical swipe.

## Scope
In: the spec's §3 (13 parts and SiteHeader's `end` slot). Out: the spec's §6 (payments, address and
checkout forms, a mini cart, wishlists, review lists, product search and filters, maps, hover zoom,
cart or stock state in the browser, money maths).

## Success criteria
| Criterion | Measure |
|---|---|
| Accessible | 0 axe violations light and dark for every new story; keyboard tests per part; all four browser guards clean; 44px targets on touch |
| Works before the script | Server HTML of ProductHeader, Cart and the code field holds a working form (method, action, names, values); ProductGrid, PriceList, OrderSummary, Rating and CartLink need no script |
| Honest | Prices render exactly as given; a rating always shows its count and source; "Open now" never in server HTML |
| Compatible | Every existing test unchanged; every existing story's geometry unchanged against `c917486` (Gallery, AppFrame and SiteHeader included) |
| Light | `/site` at the line the owner sets (expected near 100 kB); each interactive part within its own line |
| Released | A minor, merged and published only on the owner's word |
