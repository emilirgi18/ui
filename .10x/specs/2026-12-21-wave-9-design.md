# Wave 9: shop and places — design spec

**Date:** 2026-12-21 · **Status:** Spec for the owner's review (design presented 2026-12-21; the
owner asked for the spec)
**Feature slug:** `wave-9` · **Follows:** `2026-12-20-wave-8-design.md`, ADR-019 and
`decisions/product-manager/roadmap.md` · **Release:** with waves 7 and 8 as 0.5.0 if Version PR #9
is still open when wave 9 reaches `main`; otherwise 0.6.0

## 1. Purpose

`/site` can build a company's pages, its posts, events and bookings, but not a shop's or a place's:
a grid of products, one product's first screen, a cart, a menu or a price list, a list of
locations. Wave 9 adds them, and the parts they share:
- **Shop:** ProductGrid and ProductCard, ProductHeader, Cart, OrderSummary, CartLink.
- **Places:** PriceList, Locations.
- **Shared:** Rating, RatingInput, ScrollRow, BeforeAfter, and a phone frame for AppFrame.

The package stays a UI package: it takes no payments, keeps no cart, adds up no money and fetches
nothing. Every form posts to the app's action, as ContactForm does. Every default stays today's
look: an app that upgrades and changes nothing looks and behaves the same (Gallery and AppFrame
included).

## 2. Decisions from brainstorming (2026-12-21)

"Owner" marks the owner's answers; "proposed" marks defaults for the owner to confirm in review.

| Question | Answer |
|---|---|
| A before/after photo slider | Included: BeforeAfter, built on the existing Slider (owner) |
| How prices come in | The app's formatted strings ("€24.00"), totals included, as Pricing takes them; the package never adds up money (owner) |
| How Add to cart and the cart's controls reach the shop | A form posted to the app's action, a URL or a React action, with fixed field names, working before the page's script runs (owner) |
| Where the parts live | `/site`, beside Pricing, Gallery and ContactForm; its size line rises to the measured size, after the owner sees the number (owner) |
| Options that make no existing combination | Stay choosable, marked "Not available"; choosing one moves the other options to the first combination that has it, and says so. Disabling them would trap a keyboard user (proposed; refines "disables" in the design) |
| The cart's quantity changes | Post by themselves after a short pause only with a React action, which keeps the page; with a URL, a post would reload the page mid-change, so "Update cart" stays the way (proposed) |
| Extra form fields (a CSRF token) | `formFields`, rendered inside each form the part owns, as ContactForm's `children` (proposed) |
| Where CartLink goes | A new `end` slot in SiteHeader, kept in the bar on phones; SiteHeader's `action` takes only a label and a link (proposed) |
| A rating's half stars | Drawn to the nearest half by class, no inline style; the number beside them is exact (proposed) |
| Where RatingInput lives | `/site`, with the roadmap; an app may import it from there (proposed) |

## 3. Components

### 3.1 Shared rules
- **Prices** are strings or nodes the app formats. A reduced price shows the old one struck through
  with hidden words "Was" and "Now", because a strike alone is not read out.
- **Forms** take `action` (a URL, posted as a plain form, or a React action that receives the
  `FormData`), `method` (`post` by default), `formFields`, `message` and `tone` (`success` or
  `danger`), as ContactForm does. The message sits in a status region and is announced; with
  `danger` it is an alert. Field names are fixed and listed per part; the README lists them all.
- **Links** go through `safeHref`. **Photos** are `Photo` props (`alt`, `width`, `height`, `sources`).
- **Labels** are plain strings in a `labels` object, so a server page can pass them; `{n}` and
  `{name}` are filled in, and counts use `Intl.PluralRules` for one and other.
- **Server-safe** parts carry no `'use client'`; client parts render complete HTML on the server.

### 3.2 Rating
- `value` (0 to 5), `count` and `source` are required: "4.6 out of 5 from 128 reviews on Google".
  `href` links the text to the reviews.
- Five stars drawn full, half or empty to the nearest half, hidden from screen readers; the
  sentence is the text. `size="small"` (in cards) shows the stars and "4.6 (128)" and keeps the
  whole sentence as the accessible text.
- Server-safe. Stars use the ink colour; nothing depends on colour alone.

### 3.3 RatingInput
- Five stars that are radios in a group ("1 star" to "5 stars"), with a visible label ("Your
  rating") and an optional description and error. Arrow keys move and choose, as any radio group.
- Posts `rating` (the name can be changed with `name`). `isRequired` makes a choice needed.
- Hovering or focusing a star fills the stars up to it; the chosen value is also written in words
  beside them ("4 stars"). Each star is a 44px target on touch.
- Built on the package's RadioGroup; client.

### 3.4 ProductCard and ProductGrid
- **ProductCard:** `href`, `name`, `photo`, `price`, `was`, `badges` (short strings: "New", "Sale",
  "Sold out"; shown with the package's Badge), `rating` (a Rating at `size="small"`), `swatches`
  (`{ color, label }[]`, up to four dots and a visible "{n} colours").
- The whole card is one link, its name the link text; badges, price and rating follow it in the
  reading order. A photo at a fixed ratio (4:5 by default, `ratio` takes `square` or `landscape`).
- **ProductGrid:** `products` (cards' props with an `id`), `titleLevel` (2, 3 or 4, as ProjectGrid),
  `empty`. Two columns on phones, three from 768px, four from 1280px. A list (`ul`).
- Server-safe; no script; the card's hover lifts by 2px and the photo zooms within its frame, both
  off under reduced motion.

### 3.5 ProductHeader
One product's first screen. Props:
- `id` (posted as `product`), `name` (the page's h1), `price`, `was`, `rating`, `photos`
  (`ProductPhoto`: a Gallery photo plus `value`, the option value it shows, such as `sage`),
  `options`, `variants`, `action` and the form props, `note` (under the button: "Free delivery over
  €50"), `children` (the description, under the note), `labels`.
- **Gallery:** under 1024px, a ScrollRow of the photos. From 1024px, the main photo with the
  thumbnails under it; a thumbnail shows its photo, "Open larger" opens Gallery's dialog at that
  photo. Choosing an option value that has photos shows those and the photos with no `value`. From
  1024px the gallery sits left and stays in view while the details scroll (CSS `position: sticky`).
  Before the script runs, the thumbnails link to each photo's large file, as Gallery's tiles do.
- **Options** (`{ name, label, kind: 'swatch' | 'button', values: { id, label, color? }[] }[]`):
  each is a radio group posted under its `name`. Swatches show their colour with a ring that meets
  3:1 on the ground and their name in the label ("Colour: Sage"); buttons show their text. The
  first variant that is not sold out is chosen at first, or `defaultOptions`.
- **Variants** (`{ id, options: Record<name, valueId>, price?, was?, soldOut?, left? }[]`): the
  chosen combination's price replaces `price`; `left` shows "Only {n} left"; `soldOut` marks its
  value "Sold out" and turns the button into a disabled "Sold out". A value with no variant for the
  other current choices is marked "Not available" and stays choosable; choosing it moves the other
  options to the first combination that has it and says "Size changed to S" in the status line.
- **Quantity:** the package's NumberField, `quantity`, from 1 to `maxQuantity` (99) or `left`.
- **Add to cart** posts `product`, `variant` (kept current once the script runs; before that the
  app works the variant out from the options), every option by its `name`, `quantity` and
  `formFields`. While a React action runs, the button says "Adding…" and stays where it is.
- **Result:** `message` and `tone`, as ContactForm: "Added to your cart" with a link to the cart, or
  the app's error. The package keeps no cart.
- Client.

### 3.6 Cart
- `lines` (`{ id, href, name, photo, options?: string[], price, was?, total?, quantity,
  maxQuantity? }[]`), `action` and the form props, `summary` (an OrderSummary, beside the lines from
  1024px and under them on phones), `empty` (what shows with no lines: a heading and a link back to
  the shop by default), `labels`.
- One form for the lines. Each line posts `line` (its id) and `quantity`, in order, so
  `formData.getAll('line')` and `getAll('quantity')` pair up. "Update cart" posts `intent=update`;
  a line's Remove posts `remove` with its id.
- With a React action, a quantity change posts by itself after 600 ms with `intent=update`, and the
  app's `message` ("Cart updated") is announced; "Update cart" then hides. With a URL it stays.
- After Remove, once the app's new `lines` arrive, focus goes to the next line's quantity, or the
  last line's, or the empty state's heading.
- Each line: photo, name (a link), its options as text ("Colour: Sage · Size: M"), price, the
  quantity stepper ("Quantity for {name}"), Remove ("Remove {name}"), and `total` when given.
- Client.

### 3.7 OrderSummary
- `rows` (`{ label, value, tone?: 'discount' }[]`: "Subtotal", "Shipping: Free", "Discount −€5.00"),
  `total` (`{ label, value }`), `note` ("Taxes included"), `checkout` (`{ label, href }`, the link
  to the app's checkout), `heading` ("Order summary").
- `code`: when given (`{ action, label?, message?, tone?, formFields? }`), a field for a discount
  code posted as `code` in its own form. It sits beside the Cart's form, never inside it.
- A description list (`dl`); adds nothing up. Server-safe.

### 3.8 CartLink
- `href`, `count`; a cart icon link whose accessible name is "Cart, {n} items" ("Cart" with none);
  the count shows in a badge from 1 and as "99+" above 99.
- **SiteHeader's `end` slot (new):** SiteHeader's `action` takes only a label and a link, so it
  gains `end?: ReactNode`, drawn in the bar after the action. Under 1024px it stays in the bar
  beside the menu button, never inside the menu, so the cart is one tap away. Without `end` the
  header renders as today.
- Server-safe; it shows what it is given and announces nothing (the add-to-cart result does).

### 3.9 PriceList
- `sections` (`{ id, title, note?, items: { name, description?, price, note?, marks? }[] }[]`),
  `marks` (`{ id, short, label }[]`: `{ id: 'vg', short: 'VG', label: 'Vegan' }`), `titleLevel`.
- Each item: name and price on one line, wrapping at 200% text; description and note ("45 min")
  under it; marks as their short letters with the full label as hidden text. Under the list, a
  visible key ("VG Vegan · GF Gluten-free"); nothing relies on colour.
- Two columns of sections from 1024px; one on phones. Server-safe; no script.

### 3.10 Locations
- `places` (`{ id, name, street, district, town?, photo?, mapUrl?, href?, week?, special?,
  timeZone? }[]`), `showStatus`, `titleLevel`, `labels`.
- Each place: photo, name (a link with `href`), street and district, today's hours, "Open now" or
  "Closed now" worked out in the place's zone with the opening-hours helpers, after the page runs
  (never in the server's HTML, as Hours), and "Get directions" (named "Get directions to {name}")
  to the app's `mapUrl`. No map is loaded.
- One column on phones, two from 768px, three from 1280px. Client (the clock only).

### 3.11 ScrollRow
- Children are the items; `label` names the region ("Photos of the kitchen"); `itemSize`
  (`photo`, `card` or `wide`) sets the item width.
- The row scrolls sideways with snap points and takes keyboard focus. "Previous" and "Next" buttons
  scroll by the row's width, are disabled at the ends, and are hidden when everything fits. It
  never moves by itself; under reduced motion it jumps.
- Before the script runs, the row scrolls by touch, wheel and keyboard; the buttons are hidden.
- Client.

### 3.12 BeforeAfter
- `before` and `after` (Photo props, each with its own alt text), `label` ("Kitchen, before and
  after"), `labels` (`before`, `after`), `defaultValue` (50).
- The before photo is on the left of the divider and the after photo on the right. The slider's
  value is the divider's place from the left, in percent: at 40 the left 40% shows the before
  photo and the rest the after photo. "Before" and "After" tags sit on their sides. The divider is the package's Slider: drag it, use the arrow keys, Page Up and
  Page Down, Home and End, or click anywhere on the photos. Its value is read as "Before 40%,
  after 60%".
- The photos' area lets the page scroll up and down on touch (`touch-action: pan-y`); only a
  sideways drag moves the divider.
- Before the script runs: a still 50/50 split; both photos and their alt text are in the HTML.
- The cut is a CSS variable set on the element (`--split`), so a strict policy allows inline
  styles as for the Slider already. Client.

### 3.13 AppFrame's phone
- `device="phone"`: a phone's outline with rounded corners and a slim top bar, the child at its
  own aspect ratio inside. `url` is not shown. The default (`browser`) is unchanged.
- Server-safe.

## 4. Architecture changes
- **Homes:** every new part in `src/site`; SiteHeader gains the `end` slot. Gallery's dialog moves to a module both Gallery and
  ProductHeader import; Gallery renders the same. Locations reuses `opening-hours.ts`. RatingInput
  uses `forms/Radio`, the quantity uses `forms/NumberField`, BeforeAfter `forms/Slider`, badges
  `data/Badge`: all allowed by the layer rule (site may import any app folder).
- **ADR-020** records: the shop parts in `/site` and its new size line (owner); prices as the app's
  strings (owner); forms posted to the app's action with fixed field names (owner); a cart that posts
  by itself only with a React action; options that are never disabled.
- **Dependencies:** none new.
- **CSS:** Tailwind classes; no new tokens. Swatch rings, the star colour and the "Sold out" and
  "Not available" marks use existing colour pairs, checked by the contrast script.
- **Inline styles (CSP):** BeforeAfter's `--split` and the Slider thumb's position (React Aria),
  which the README's list already names for Slider; the README adds BeforeAfter.
- **Strings:** "Was", "Now", "{n} out of 5 from {count} reviews on {source}", "{n} stars", "Your
  rating", "{n} colours", "Add to cart", "Adding…", "Sold out", "Not available", "Only {n} left",
  "{option} changed to {value}", "Quantity", "Quantity for {name}", "Remove {name}", "Update
  cart", "Your cart is empty", "Back to the shop", "Order summary", "Total", "Discount code",
  "Apply", "Go to checkout", "Cart", "Cart, {n} items", "Open now", "Closed now", "Get directions
  to {name}", "Previous", "Next", "Before", "After", "Before {b}%, after {a}%", "Open larger".
- **size-limit:** "site sections (everything in /site)" set to the measured size after the owner
  sees the number (expected about 95 to 100 kB; NumberField's number parsing is the largest
  addition); new lines for ProductHeader, Cart with OrderSummary, BeforeAfter, ScrollRow, and the
  server-safe shop and place parts, each a few kB above its measurement; every other line
  unchanged. The app set's line is not touched.

## 5. Quality gates
The v1 gates apply to every new part: keyboard tests, axe in light and dark, stories with every
variant in both themes and clean in the story sweep (all four browser guards, 200% text included),
the server-render test. Plus:
- **Unchanged by default:** every existing story keeps its geometry at 390, 820 and 1440 against a
  build of `main` at `c917486` (Gallery, AppFrame and SiteHeader included); every existing test
  passes unchanged.
- **SiteHeader's `end`:** in the bar at 1440 and at 320 (beside the menu button, not in the menu),
  in the tab order after the action; at 320 the bar does not run past the edge with a CartLink.
- **Prices:** a reduced price reads "Was €30.00, now €24.00"; every price, total and row value
  renders exactly the string it was given (tests pass odd ones: "from 9,90 €", "Free", "—").
- **Forms:** each form's `FormData` holds exactly the listed fields, with `formFields` too; posts to
  a URL and to a React action; `message` is announced, `danger` as an alert; server HTML holds a
  working form (method, action, names, values) for ProductHeader, Cart and the code field.
- **ProductHeader:** a variant's price, "Only 3 left", "Sold out"; "Not available" moves the other
  options and says so; the gallery follows the colour; the dialog opens at the chosen photo; the
  quantity stays within its limits; at 320px nothing runs past the edge and the button is
  reachable.
- **Cart:** the pairs of `line` and `quantity`; Remove's `remove`; the 600 ms post only with a
  React action, once per pause; focus after Remove (middle, last, only line); the empty state.
- **Rating and RatingInput:** the sentence is required by the types; half stars by class; the
  input's keyboard, `isRequired`, and its value in `FormData`.
- **ScrollRow:** the buttons scroll by a page and are disabled at the ends and hidden when it fits;
  the region takes focus; nothing moves without input.
- **BeforeAfter:** keys, a click and a drag move it; its value text; both alt texts present; a
  vertical swipe on a phone scrolls the page (Chromium touch emulation and Firefox).
- **PriceList and Locations:** marks and their key; "Open now" never in server HTML; the status in
  the place's zone; directions links through `safeHref`.
- **Browsers:** the new stories in Chromium and Firefox at 320, 390 and 1440 (no sideways scroll,
  nothing past the edge, no console errors).
- **Focus rings** on every new control; 44px targets on touch.
- **Release:** a minor changeset; merged into `main` and pushed only with the owner's word; published
  by merging the Version PR, only with the owner's word.

## 6. Not in wave 9
- **Later (roadmap):** W10 docs, help and updates; W11 accounts and onboarding; charts.
- **Not planned:** payment, address and checkout forms; a slide-out mini cart; wishlists; a list of
  reviews (Quote and QuoteRow show chosen ones); product search and filters (TagFilter's links
  filter); interactive maps; hover zoom; keeping stock or a cart in the browser; currency or tax
  maths.

## 7. Risks

| Risk | Mitigation |
|---|---|
| NumberField posts its value from a hidden input that a typed value does not update before the script runs | Spike first; fallback: the server renders a plain `input type="number"` with the name, and the stepper takes over after hydration |
| A Slider over photos fights the page's vertical scroll on phones | Spike `touch-action: pan-y` in Chromium touch emulation and Firefox first; fallback: the drag only on the divider's handle |
| Focus after Remove depends on the app's re-render, which may be slow or keep the line | Focus moves only when the line has gone from `lines`; until then the line shows "Removing…" |
| Option combinations become hard to follow with many options | Tested with three options and missing combinations; the status line names what moved |
| Swatches the app chooses (white, near-white) vanish on the ground | A ring that meets 3:1 on both grounds, and the name always in the label |
| `/site` grows past the expected 100 kB | Measured after every batch; the owner sets the line before it is raised |
| A cart link beside the menu button crowds a 320px bar | Spiked at 320px with 200% text and a long brand name; CartLink is an icon and a count only; fallback: the bar's gaps tighten under 360px |
| Moving Gallery's dialog changes Gallery | Its geometry, its tests and the server-render test must stay identical |

## 8. Order of work (Planning sets it)
1. **Spike:** NumberField before hydration; BeforeAfter's touch scrolling; the cart's 600 ms post
   with a React action; first size readings.
2. **Batch 1, server-safe:** Rating, ProductCard and ProductGrid, PriceList, OrderSummary, CartLink,
   AppFrame's phone.
3. **Batch 2, interactive:** RatingInput, ScrollRow, BeforeAfter, Locations.
4. **Batch 3:** ProductHeader (and Gallery's shared dialog).
5. **Batch 4:** Cart.
6. **Release prep:** stories, README (a shop section with every form's field names, a places
   section, the CSP list), the changeset, the size lines after the owner's word.
