# Engineering Manager: wave-9

**Date:** 2026-12-21 · **Spec:** `.10x/specs/2026-12-21-wave-9-design.md` · **ADR:** ADR-020

## Plan: W0–W5, 29 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 NumberField before hydration: server HTML in Chromium with script off, type a number, submit, read the posted body; the same after hydration | — |
| | T0.2 BeforeAfter's touch: our Slider over two photos with `touch-action: pan-y`; a vertical swipe scrolls the page and a sideways drag moves the divider (Chromium touch events, Firefox) | — |
| | T0.3 The cart's timed post: a React action, a 600 ms pause, `requestSubmit` with `intent=update`, one post per pause; focus after a line leaves `lines` | — |
| | T0.4 SiteHeader with an `end` CartLink at 320px, 200% text and a long brand name; first size readings with stub parts | — |
| W1 Server-safe | T1.1 `prices.tsx` (price, was, hidden words) and Rating (full and small) | — |
| | T1.2 ProductCard and ProductGrid | T1.1 |
| | T1.3 PriceList with marks and the key | T1.1 |
| | T1.4 OrderSummary and its code form | T1.1 |
| | T1.5 CartLink and SiteHeader's `end` | T0.4 |
| | T1.6 AppFrame's phone | — |
| | T1.7 Tests and stories for W1; sizes measured | T1.1–T1.6 |
| W2 Interactive | T2.1 RatingInput | — |
| | T2.2 ScrollRow | — |
| | T2.3 BeforeAfter | T0.2 |
| | T2.4 Locations | — |
| | T2.5 Tests and stories for W2; sizes measured | T2.1–T2.4 |
| W3 ProductHeader | T3.1 Move Gallery's dialog to `photo-dialog.tsx`; Gallery identical | — |
| | T3.2 `product-options.ts`: chosen variant, "Not available", moving to the first combination, photos for a value | — |
| | T3.3 The gallery: photo row under 1024px, main photo and thumbnails above, the dialog, sticky | T2.2, T3.1 |
| | T3.4 Options, variants, price, stock line, quantity and the form | T0.1, T3.2 |
| | T3.5 The result, "Adding…", the status line for moved options | T3.4 |
| | T3.6 Tests and stories for W3; sizes measured | T3.1–T3.5 |
| W4 Cart | T4.1 Lines and the form (`line`/`quantity` pairs, `intent`, `remove`) | T0.1 |
| | T4.2 The timed post with a React action; "Update cart" hidden then | T0.3, T4.1 |
| | T4.3 Remove: "Removing…", focus after the line leaves | T4.1 |
| | T4.4 The layout with OrderSummary; the empty state | T1.4, T4.1 |
| | T4.5 Tests and stories for W4; sizes measured | T4.1–T4.4 |
| W5 Release prep | T5.1 The server-render block (`wave9`, `evil` links); check-dist; `npm run check` | W1–W4 |
| | T5.2 README (shop with every form's field names and an `Intl.NumberFormat` example, places, CSP), ADR-020 final, changeset; size lines after the owner's word; geometry against `c917486`; sweeps in Chromium and Firefox, 200% text | T5.1 |

## Risks to the plan
- T0.1 may change T3.4 and T4.1 (fallback: a plain number input until hydration).
- T0.2 may change T2.3 (fallback: drag on the handle only).
- `/site`'s size: measured after each batch; the line is raised only after the owner sees the
  number; batches continue against a local reading meanwhile.
- Merges, pushes and publishing only on the owner's word.
