# ADR-020: Wave 9 shop and place parts in `/site`, prices as the app's strings, forms posted to the app's action

**Status:** Accepted
**Date:** 2026-12-21
**Feature:** wave-9
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 9 (spec `2026-12-21-wave-9-design.md`) adds a shop's and a place's parts to the package:
ProductGrid and ProductCard, ProductHeader, Cart, OrderSummary, CartLink, PriceList, Locations,
Rating, RatingInput, ScrollRow, BeforeAfter, AppFrame's phone and a slot in SiteHeader. A shop
raises questions no earlier wave did: where money is worked out, how a cart talks to a backend the
package knows nothing about, what happens before the page's script runs, and what a choice that
makes no product does.

`/site` measures 79.17 kB on its 82 kB line (size-limit). Measured with esbuild on today's `dist`,
the app parts wave 9 needs add 12.45 kB to it (84.85 to 97.30: NumberField 7.27, Slider 4.84,
RadioGroup 0.65, Badge 0.40, shared code counted once).

## Decision
1. **Every wave 9 part goes in `/site`** (owner, 2026-12-21), beside Pricing, Gallery and
   ContactForm, one import path for page parts, as ADR-019 chose for Booking. The "site sections
   (everything in /site)" line rises to the measured size after the owner sees the number (expected
   near 100 kB). ProductHeader, Cart with OrderSummary, BeforeAfter, ScrollRow and the server-safe
   shop and place parts get their own lines. A page still pays only for what it imports
   (`sideEffects` is CSS only).
2. **Prices, totals and row values are the app's strings or nodes** (owner). The package never
   parses, adds, rounds or formats money, so tax, discounts, shipping and rounding always match the
   app's checkout. A reduced price is drawn as the old one struck through, with hidden "Was" and
   "Now" words.
3. **Every form posts to the app's `action`** (owner): a URL (a plain form post that works before
   the script runs) or a React action that receives the `FormData`. Field names are fixed:
   ProductHeader posts `product`, `variant`, each option's `name` and `quantity`; Cart posts pairs
   of `line` and `quantity`, `intent=update` or `remove`; OrderSummary's code field posts `code`;
   RatingInput posts `rating`. `formFields` adds the app's own hidden fields (a CSRF token). The
   result comes back as `message` and `tone`, as ContactForm. The package keeps no cart and no
   stock.
4. **The cart posts by itself only with a React action.** After a quantity change and 600 ms
   without another, the form is submitted with `intent=update`. With a URL, a submit would load a
   new page under the person's hands, so "Update cart" stays the way there.
5. **No option value is ever disabled.** A value with no variant for the other current choices is
   marked "Not available" and stays choosable; choosing it moves the other options to the first
   combination that has it, and the status line says what moved. A sold-out combination stays
   choosable and turns the button into a disabled "Sold out". Disabled radios are skipped by the
   keyboard and can leave a choice out of reach.
6. **Before the script runs, every part shows a useful still state:** ProductHeader's form posts
   its defaults and chosen options (the app works out the variant); Cart posts with "Update
   cart"; ScrollRow scrolls without its buttons; BeforeAfter shows a 50/50 split with both alt
   texts; Locations shows no "Open now" (as Hours). `useHydrated` decides what changes after.
7. **SiteHeader gains `end?: ReactNode`**, drawn after the action and kept in the bar beside the menu
   button under 1024px, for CartLink. Without it SiteHeader renders as today.
8. **Gallery's dialog moves to a shared module** used by Gallery and ProductHeader; Gallery's output
   stays identical.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A `/shop` entry | `/site`'s line stays near 82 kB | One more import path; ProductHeader uses Gallery's dialog and ScrollRow, which live in `/site` | The owner chose `/site` |
| Amounts as numbers and a currency, formatted and added up by the package | Less work for an app without a formatter | Disagrees with the checkout on tax, discounts and rounding; money maths in a UI package | The owner chose strings |
| Callbacks (`onAddToCart`, `onQuantityChange`, `onRemove`) | Simple with a client-side cart store | Nothing works until the script has loaded; every app writes its own posting | The owner chose forms; a React action covers client-side handling |
| Auto-post with a URL action too | One behaviour everywhere | A full page load mid-change loses focus and typing | Decision 4 |
| Disable impossible option values | Common in shops | Keyboard users can't reach them; a choice can trap the person | Decision 5 |
| A third-party carousel or before/after library | Ready-made | Autoplay and drag-only defaults; another dependency | Our Slider and a scroll container are a few lines |

## Consequences

### Positive
- Any backend fits: the parts take the strings it already formats and post plain forms.
- Product and cart pages work before the script loads, and on a server-only page.
- No new dependency; React Aria's pinned range covers every part.

### Negative
- `/site` grows by about a fifth (owner's call on the line).
- Apps format every price and work out every total themselves; the README shows how with
  `Intl.NumberFormat`.
- With a URL action the cart needs a button press to save a quantity.

### Risks
- NumberField's posted value may not follow a typed number before hydration: spiked first; fallback
  a plain number input until the script runs.
- A slider over photos may block vertical scrolling on phones: spiked first with `touch-action:
  pan-y`; fallback a drag on the handle only.
- Focus after Remove waits on the app's new `lines`; the line shows "Removing…" until then.

## Dependencies
- Depends on ADR-019 (`/site` holds page parts that use app parts) and ADR-018's layer rule (site
  may import every app folder).
- Constrains W10 and W11: forms there post to the app's action with fixed names and `formFields`,
  and options are never disabled.

## Update 2026-12-21: built
Built as decided on branch `wave-9`. What the build added to the decision:
- **Quantities post from the visible input** (`name` on React Aria's `Input`, whole numbers, no
  grouping). React Aria's own `name` posts from a hidden input that typing doesn't change until the
  script runs (spike T0.1).
- **React's form reset is cancelled** in ProductHeader and Cart. After a React action React resets
  the form, and React Aria then puts each radio and quantity back to its first value. In the cart
  that would also post again. React Aria skips a cancelled reset, so the choice stays, and the
  cart's quantities come from the app's new `lines`.
- **The cart's first submit button is a hidden `intent=update`**, so Enter in a quantity updates
  instead of pressing the first line's Remove. It is also the timed post's submitter. Any post
  drops a waiting timed one.
- **Posting before the script needs a URL or a server function:** React renders a browser-only
  function `action` with a placeholder that posts nothing. The README says so for every form part.
- **BeforeAfter on touch** (spike T0.2, Chromium and Firefox): React Aria starts a drag on its
  track's pointerdown and touchstart and cancels the touch. The part holds both back for touches on
  the photos and moves the divider itself on a sideways drag or a tap; the track is `pan-y`.
  Vertical swipes scroll the page.
- **ProductHeader's photos from 1024px** sit beside the thumbnails, with the main photo's width
  capped so its height fits the screen under the header: a sticky column taller than the screen
  never shows its bottom.
- **SiteHeader at 320px with text at 200%** can't hold a long name, a CartLink and the menu (spike
  T0.4). The brand now wraps (`min-w-0`), which also fixed a long name running under the menu
  button before `end`. The README advises a short name or a `mark` there.
- **check-dist** counts any `useX(` call as a hook, so a module whose only hook is the package's own
  (Locations' `useMinute`) still gets `'use client'`.
- **Sizes** (owner's decision): `/site` 100 kB for the wave (96.61 kB built); its own lines for
  ProductHeader (49), Cart with OrderSummary (37), RatingInput (27), BeforeAfter (24), ScrollRow
  (23), Locations (13) and the server-safe shop and place parts (15).

## Update 2026-12-21: review
QA found that a choice or quantity made before the page's script ran was lost when it arrived. React
keeps it in the DOM while hydrating; the next render put React Aria's state back. ProductHeader,
Cart and RatingInput now take their form's state once on mount (Decision 3's "works before the
script" includes the moment the script arrives). Until then, their look follows the native radios.
React Aria's text fields elsewhere in the package have the same gap; that is a separate fix.
