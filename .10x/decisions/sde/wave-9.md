# SDE: wave-9

**Spec:** `.10x/specs/2026-12-21-wave-9-design.md` · **ADR:** ADR-020 · **Branch:** `wave-9`

## W0 spike (2026-12-21)
- **T0.1 NumberField before hydration: the risk is real.** With `name` on React Aria's NumberField,
  the value posts from `<input type="hidden" name value>`, which typing does not change before the
  script runs; a typed quantity would be lost. **Fix:** no `name` on the NumberField, `name` on its
  visible `<Input>` instead, with `formatOptions={{ useGrouping: false, maximumFractionDigits: 0 }}`
  so the text is the number. Then there is no hidden input, the visible one posts what is typed
  before and after hydration, and React Aria still clamps and steps (42 became 9 on blur with a
  maximum of 9; ArrowDown 9 to 8). For quantities only (whole numbers); the package's NumberField is
  unchanged. Used by ProductHeader (T3.4) and Cart (T4.1).
- **T0.3 the cart's timed post: works.** A 600 ms timer reset on every change, then
  `form.requestSubmit(updateButton)` with the button `hidden`: one post per pause, and the hidden
  submitter still adds `intent=update` (jsdom; FormData `line`, `quantity`, `intent` in order).
- **T0.2 BeforeAfter's touch** moved to T2.3 (it needs the real part), and **T0.4 the header at
  320px** was run with T1.5 (below).

## W1 server-safe (2026-12-21)
Built: `prices.tsx` (Price), `Rating.tsx` (Rating, `starFills`), `ProductCard.tsx` (ProductCard,
ProductGrid), `OrderSummary.tsx`, `CartLink.tsx`, `PriceList.tsx`; AppFrame `device="phone"`;
SiteHeader `end`; `CartIcon` in `lib/icons.tsx`; product cards join the photo zoom in `motion.css`.
Tests: `site-products.test.tsx` (12), `site-cart.test.tsx` (5), `site-places.test.tsx` (3), SiteHeader
`end` in `site-header-variants.test.tsx` (2), the phone in `blocks.test.tsx` (1), a `wave9` block in
`server-render.test.tsx` (2). Stories: `Shop.stories.tsx` (Products, NoProducts, Summary,
HeaderWithCart, Ratings), `Places.stories.tsx` (CafeMenu, SalonPrices), `Media.stories.tsx`
(PhoneFrame).

### Deviations from the plan
- **RatingInput gets its own file** (`RatingInput.tsx`, W2): it is a client part, and sharing
  `Rating.tsx` would have made Rating a client module.
- **Stars are two paths, not a clip:** a full star and its left half (the lowest inner point sits on
  the middle line), so a half star needs no clip-path id and no hook. Empty stars in `line-strong`,
  filled in `ink`.
- **ProductCard has no 2px lift:** like ProjectGrid and PostList it has no card frame, so only the
  photo zooms (a lift without a frame reads as a jump).
- **Links:** plain `<a>` hrefs rely on React's own block of `javascript:` URLs, as the other site parts
  do; `safeHref` stays for React Aria rows. The server-render block checks it with `evil`.
- **OrderSummary's code label wraps its input**, so the part needs no `useId` (check-dist counts
  `useId` as a client hook) and stays server-safe.
- **SiteHeader's brand may shrink** (`min-w-0`, line height 1.1): a long name wraps onto two lines
  instead of running under the buttons. Found by T0.4: "Savi Studio and Kiln Workshop" ran under the
  menu button at 320px even before `end` (an existing fault). Every existing story's geometry is
  unchanged.

### T0.4 result and a known limit
At 320px a name, a CartLink and the menu button fit (also with a long name, now wrapped); at 390px
with text at 200% too. **At 320px with text at 200%** the three cannot fit (the 44px icon buttons
grow to 88px with the text): the bar is 9px too wide with a two-word name. That is past the sweep's
own test (200% at 390, as everywhere in the package); the README will say to keep the name short or
pass only a `mark` on the smallest phones.

### Checks
- `npm run check` green: 588 tests (560 + 28), check-dist 77 client and 101 server-safe modules.
- Sizes: `/site` 81.62 of its 82 kB line (+2.45 kB); new line "shop and place parts (server-safe)"
  12.51 kB, set at 15 kB. W2 will pass 82 kB: the owner sets the new line after seeing it.
- Geometry: all 510 views of the 170 existing stories identical to `main` at `c917486` (390, 820,
  1440); no story scrolls sideways.
- `npm run a11y`: 178 stories × light and dark, 0 violations (all four guards).
- Chromium 149: the 8 new stories at 320, 390, 1440 and 200% text, 40 views clean (one 404 for the
  test server's favicon). Firefox: 24 views clean.
