# Architect: wave-9

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-9-design.md` · **ADR:** ADR-020

## Components and boundaries
| Part | Kind | Uses |
|---|---|---|
| Rating | server-safe | — |
| RatingInput | client | `forms/Radio` (RadioGroup, Radio) |
| ProductCard, ProductGrid | server-safe | `foundations/Photo`, `data/Badge`, Rating |
| ProductHeader | client | ScrollRow, the shared photo dialog, `forms/Radio`, `forms/NumberField`, Rating, `lib/hydrated` |
| Cart | client | `forms/NumberField`, `lib/hydrated`; OrderSummary through its `summary` slot |
| OrderSummary | server-safe | — (its code field is a plain form) |
| CartLink | server-safe | `data/Badge` |
| PriceList | server-safe | — |
| Locations | client (the clock) | `opening-hours.ts`, `foundations/Photo` |
| ScrollRow | client | `lib/hydrated` |
| BeforeAfter | client | `forms/Slider` |
| AppFrame `device="phone"` | server-safe | — |
| SiteHeader `end` | unchanged kind | — |
| `photo-dialog.tsx` (internal) | client | moved out of Gallery |

Every module stays in `src/site`; the layer rule already lets site import app folders. Nothing in
an app folder imports site.

## Geometry
- ProductGrid: 2 columns, 3 from 768px, 4 from 1280px; cards' photos at a fixed ratio so nothing
  shifts while they load.
- ProductHeader: one column under 1024px (photo row, then the details); from 1024px two columns,
  the gallery sticky under the header.
- Cart: lines then summary under 1024px; from 1024px lines and a summary column (about a third).
- PriceList: one column; two from 1024px. Locations: 1, 2 from 768px, 3 from 1280px.
- ScrollRow: items at fixed widths by `itemSize`; the row never wider than its box (`min-w-0`, so
  it can't grow a grid or flex parent, the lesson of wave 8's More menu).
- BeforeAfter: the before photo's ratio sets the box; the after photo fills it, cut by `--split`.
- SiteHeader `end`: in the bar after the action; under 1024px between the brand and the menu
  button.

## Data flow
- **In:** props only. Prices and totals are strings; variants, lines and places are arrays the
  app owns.
- **Out:** forms. ProductHeader `product`, `variant`, options by `name`, `quantity`; Cart `line` and
  `quantity` pairs, `intent=update`, `remove`; OrderSummary `code`; RatingInput `rating`; every form
  `formFields`. A React action gets the `FormData`; a URL gets a plain post.
- **Back:** the app re-renders with new props (`message`, `tone`, `lines`, `count`). ProductHeader's
  chosen options and quantity are its own state, kept across re-renders; Cart's quantities reset to
  the app's `lines` when they change.
- **Derived in the part:** the chosen variant (options against `variants`), the photos for the
  chosen value, "Not available" marks, which ScrollRow buttons apply, "Open now".

## Failure modes
| Failure | Behaviour |
|---|---|
| The script never loads | Forms post their HTML values; the photo row scrolls; BeforeAfter is a still split; no status line |
| The action fails | The app passes `tone="danger"` and its `message`; the form keeps its values |
| `variants` has no match for the defaults | The first variant's options are chosen; with no variants at all, the button posts `product` and options without `variant` |
| A variant has no photos for its value | The photos without a `value` show |
| The app's `lines` keep a removed line | The line stays, marked "Removing…" while the action runs, then as given; focus stays on Remove |
| A swatch colour is near the ground | A ring at 3:1 on both grounds; the name is always in the label |
| A `mapUrl` or `href` is unsafe | `safeHref` drops it; the text stays |
| Zone unknown to the browser | Locations shows no status (as Hours) |
