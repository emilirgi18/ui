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

## W2 interactive (2026-12-21)
Built: `RatingInput.tsx`, `ScrollRow.tsx`, `BeforeAfter.tsx`, `Locations.tsx`, all `'use client'`.
Hours now exports `useMinute`, `HOURS_LABELS`, `timeText`, `rangeText` and `statusLine` for Locations
(module exports only, not from `/site`); its output is unchanged (its 15 tests pass as before).
Tests: `site-rating-input.test.tsx` (5), `site-media.test.tsx` (ScrollRow 4, BeforeAfter 5),
Locations in `site-places.test.tsx` (4), a "wave 9 batch 2 on the server" block in
`server-render.test.tsx` (2). Stories: ReviewForm (Shop), Branches (Places), PhotoRow, RowThatFits
and BeforeAndAfter (Media).

### T0.2 BeforeAfter's touch: works, with two holds on React Aria
React Aria's slider track sets `touch-action: none` and starts a drag on pointerdown **and** on
touchstart, moving the divider to where the finger lands and cancelling the touch, so the page could
not scroll over the photos. The part:
- sets `touch-action: pan-y` on the track (a prop style wins over React Aria's);
- stops the touch's pointerdown and touchstart in the capture phase before React Aria sees them
  (not on the handle, which keeps React Aria's own drag);
- moves the divider itself once a finger has gone 8px sideways and more sideways than down, or on a
  tap (lifted within 8px). The mouse keeps React Aria's click and drag.

Chromium 149 with CDP touch input at 390px, on a page that can scroll: a vertical swipe scrolled the
page 202px and left the value at 50; a sideways drag set 25; a tap set 80; dragging the handle set
40; End and Home gave 100 and 0. The first build, which held only pointerdown, moved the divider to
80 on the vertical swipe: the touchstart hold is needed. Mouse: a click set 30, a drag 70, and the
after photo's clip followed (`inset(0 0 0 70%)`). Firefox (WebDriver BiDi touch actions): a sideways
drag set 25 and a tap 80, and the vertical swipe left the value at 50. Its page did not scroll, but
neither did a control swipe over the heading, so BiDi's touch does not scroll pages there and that
part stays Chromium-only.

### Deviations from the plan
- **The directions link is named by `aria-label`** ("Get directions to Kohvik Talu Pärnu"), not a
  sr-only tail: the test library's name calculation drops the tail's leading space. The name starts
  with the visible words (WCAG 2.5.3).
- **RatingInput's stars wrap:** at 390px with text at 200% five 88px stars scroll sideways (the sweep
  caught it); `flex-wrap` puts the fifth on a second line there and changes nothing at 100%.
- **check-dist counts any `useX(` call as a hook.** It knew only React's hook names, so Locations,
  whose only hook is Hours' `useMinute`, read as needing no `'use client'`. Without the directive it
  would break as a server component. On the current build the wider rule changes only Locations'
  result.

### Checks
- `npm run check` green: 608 tests (588 + 20), check-dist 81 client and 101 server-safe modules.
- Sizes: `/site` 87.36 kB (+5.74). The owner set its line to **100 kB for the whole wave**
  (2026-12-21; the strategy projected about 97 kB). New lines: RatingInput 24.40 (27), ScrollRow 20.71
  (23), BeforeAfter 21.80 (24), Locations 10.67 (13).
- Geometry: all 510 views of the existing stories identical to `main` at `c917486`; 183 stories, none
  sideways.
- `npm run a11y`: 183 stories × light and dark, 0 violations.
- Chromium: the 13 wave 9 stories, 65 views clean (the favicon 404 again). Firefox: 39 views clean.

### For W5 (README)
- CSP list: BeforeAfter writes `--split` on its photos and `touch-action` on its track; its thumb
  writes `left`, `transform` and `touch-action` as Slider's do; RatingInput's radios are React Aria's
  hidden inputs.
- Locations loads no map: the app gives each place's `mapUrl`.

## W3 ProductHeader (2026-12-21)
Built: `ProductHeader.tsx`, `photo-dialog.tsx` (Gallery's dialog, moved; Gallery imports it),
`product-options.ts` (`chosenVariant`, `valueState`, `moveTo`, `firstChoice`, `photosFor`),
`quantity-field.tsx` (internal, for ProductHeader and Cart). `/site` exports ProductHeader and the
option and variant types. Tests: `product-options.test.ts` (5), `site-product-header.test.tsx` (8),
a "wave 9 batch 3 on the server" block in `server-render.test.tsx` (2). Stories: ProductPage and
ProductAdded (Shop).

### Deviations from the plan
- **The form's reset is cancelled** (`onResetCapture` → `preventDefault`). React resets a form after
  its action runs. React Aria's radios and number field then go back to their first values, and
  skip that only when the reset event is cancelled. Without this, the visitor's colour and size
  would jump back after Add to cart. The test proves the choice stays.
- **Thumbnails sit beside the main photo, not under it.** At 1440×900 a 4:5 main photo is 916px
  tall, so thumbnails under it fall below the fold. A sticky column taller than the screen never
  shows its bottom. The main photo's width is capped (`--room`, the screen under the header minus
  48px, times the ratio), so photo and thumbnails fit the screen. The thumbnails scroll if there
  are many.
- **One photo alone** isn't put in a ScrollRow on phones (an 88% item left an empty strip).
- **ScrollRow items are `relative`.** The tiles' sr-only "Open larger" is absolutely positioned. It
  was placed against the Section (the nearest positioned box), outside the row's scrolling box,
  which does not clip it, and the page scrolled sideways at 320px and 390px. The sweep caught it.
- **Add to cart uses a flexible basis** (`flex-[1_1_12rem]`), not `min-w-48`: a rem minimum doubled
  with 200% text and ran past a 390px screen.
- **"Adding…"** is the button's name while a React action runs; it shows the package's spinner at
  the same width (Button's `isPending`), as ContactForm does.
- **Swatches** draw their colour as an SVG `fill` (no inline style), with a `line-strong` edge for
  pale colours, an `ink` ring when chosen, and a diagonal line when sold out or not available.
  Button values are struck through and muted then. The words ("Sold out", "Not available") are in
  each radio's name.
- **NumberField exports `stepStyles`** for the quantity field (module export only, not in `/forms`).

### Checks
- `npm run check` green: 623 tests (608 + 15), check-dist 84 client and 102 server-safe modules.
- Sizes: `/site` 95.75 of 100 kB (+8.39: NumberField's parsing, the radios, the dialog's module).
  ProductHeader 46.24 kB, line 49 kB. Gallery 31.45 → 31.48 (the dialog in its own module). Cart
  (W4) has 4.25 kB of room under `/site`'s line; it reuses the quantity field and OrderSummary.
- Geometry: all 510 views of the existing stories identical to `main` at `c917486` (Gallery
  included); 185 stories, none sideways.
- `npm run a11y`: 185 stories × light and dark, 0 violations.
- Chromium: the 15 wave 9 stories, 75 views clean (the favicon 404). Firefox: 45 views clean.
- In Chromium at 1440 and 390:
  - Ink moved the size and said "Size changed to 450 ml."; the photos followed the glaze.
  - Chalk 300 ml gave "Sold out".
  - The dialog opened at the main photo and moved with the arrow keys. Escape returned focus to the
    photo that opened it.
  - A typed 9 with 3 left became 3.
  - At 1440 the column is sticky at 96px and the main photo 780px tall.

## W4 Cart (2026-12-21)
Built: `Cart.tsx` (exported with `CartLine`, `CartLabels`); the quantity field's `hideLabel`. Tests:
Cart in `site-cart.test.tsx` (9), a "wave 9 batch 4 on the server" block in `server-render.test.tsx`
(2). Stories: CartPage (a URL), CartWithAction (a stand-in app answering in 400 ms), EmptyCart.

### Deviations from the plan
- **A hidden update button comes first in the form.** The first submit button is the form's
  default, and Enter in a quantity would have clicked the first line's Remove. The hidden
  `intent=update` button is the default and the timed post's submitter.
- **The form's reset is cancelled**, as in ProductHeader. React resets a form after its action,
  and React Aria would then put each quantity back and fire `onChange`. That would start the timer
  and post again. The app's new `lines` reset the quantities instead.
- **Any post drops a waiting timed one** (`onSubmitCapture`): Enter, Remove or "Update cart" posts
  once.
- **Remove keeps its button while removing.** It reads "Removing…" and is `aria-disabled`, not
  swapped for text, so focus stays on it if the app keeps the line. `ActionSettled` clears it.
- **The summary is outside the form** (OrderSummary has its own code form) and isn't shown when the
  cart is empty.
- **The empty state's heading** gets `tabindex="-1"` only when focus moves to it after the last
  Remove. With the app's own `empty`, focus goes to its first heading.
- **A line's total stays at its top right** at every width (a grid, not a wrapping row): at 320px it
  wrapped under the unit price and the two prices read alike.
- **Before the script runs with a client function as `action`**, React renders the form with its
  `javascript:throw` placeholder action. Posting before the script needs a URL or a server action
  (React's own rule; the README will say so for every form part).

### Checks
- `npm run check` green: 634 tests (623 + 11), check-dist 85 client and 102 server-safe modules.
- Sizes: `/site` 96.61 of 100 kB (+0.86). "Cart with OrderSummary" 34.05 kB, line 37 kB.
- Geometry: all 510 views of the existing stories identical to `main` at `c917486`; 188 stories,
  none sideways.
- `npm run a11y`: 188 stories × light and dark, 0 violations.
- Chromium: the 18 wave 9 stories, 90 views clean (the favicon 404). Firefox: 54 views clean.
- In Chromium at 390 with the React action:
  - Two presses on + gave one post, answered about 1.1 s later (600 ms pause, 400 ms app).
  - Remove read "Removing…" with focus kept. After the new lines arrived, focus was on the next
    line's quantity.
  - Enter posted at once.

## W5 release prep (2026-12-21)
- **README:** a "Shop and places" section (each part; prices as strings with `Intl.NumberFormat`;
  the forms' field names; posting before the script needs a URL or a server function; check every
  post on the server; options never disabled; photos that follow options; the cart's timed post;
  SiteHeader's `end` at 320px with 200% text; AppFrame's phone). The Page sections list now names
  the new parts and which run in the browser. The CSP list adds BeforeAfter and the new radios.
- **ADR-020** has a "built" update; **changeset** `wave-9-shop-and-places.md` (minor).
- **Checks** (code unchanged since W4's sweeps):
  - `npm run check` green: 634 tests, check-dist, size lines, publint and attw.
  - Geometry with text at 200%: all 510 existing views identical to `main` at `c917486`.
  - W4's runs stand: a11y 188 × 2 clean; Chromium 90 and Firefox 54 views clean; geometry at
    100% identical.
- Implementation complete. Scratch: the `c917486` worktree in the scratchpad goes at the wave's end.

## After the reviews (2026-12-21, `b08ca99`)
- **Before the script:**
  - ProductHeader, Cart and RatingInput read their form once in a mount layout effect, taking what
    the visitor chose or typed before hydration (React keeps it in the DOM; the next render put it
    back).
  - ProductHeader applies only radios that differ from the server's choice, through `moveTo`, and
    says what moved.
  - With a React action, Cart posts the adopted quantities after the pause. `wholeNumber` parses
    them.
- **Look before the script:** while not hydrated, the options and stars use `has-checked` and
  `has-focus-visible` (stars: `label:has(~label input:checked)`). The quantity field uses
  `focus-within`. React Aria's data attributes take over after.
- **`fill`** (`src/lib/fill.ts`) fills label slots in one pass for every template that takes app
  text.
- **`swatchFill`** draws `url(` and backslashes as empty.
- **Cart at large text:**
  - The photo column is in px (64, 96).
  - The line is a container: under 16rem the quantity row spans the line and the total takes its own
    row.
  - The name breaks words.
- **Rating's star row wraps.**
- **Cart's empty state** takes focus when it has no heading.
- **README:** server checks per post; Remove carries quantities; the swatch colour rule.
- `npm run check` green: 646 tests; `/site` 97.2 of 100 kB.
