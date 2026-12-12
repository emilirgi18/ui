# Product Manager: wave-2

**Date:** 2026-12-12 · **Spec:** `.10x/specs/2026-12-12-wave-2-design.md` (approved)

## Users
1. **Emil on a client dashboard:** wants a bottom bar on phones, ⌘K to jump anywhere, inputs for
   amounts, ranges and look-ups, toggles and view switches, figures and quotas, filter tags and
   table totals.
2. **Emil on a marketing or venue site:** wants ready blocks for a section (features, logos,
   steps, pricing, a quote, people, photographs, a product frame, opening hours, questions) and a
   bar with the main action on phones.

## User stories
- As a developer on a dashboard, I give `AppShell` a `BottomNav` and phone users reach the main
  pages with a thumb; "Menu" opens the full sidebar.
- As a keyboard user, I press ⌘K (Ctrl+K), type part of a page or action, and run it with Enter;
  Escape takes me back where I was.
- As a developer, I use `ComboBox`, `NumberField`, `Slider`, `RangeSlider` and `SegmentedControl`
  with the same Field parts and look as v1's inputs.
- As a developer on a site, I put `Pricing`, `FAQ` or `FeatureGrid` inside a `Section` under its
  `SectionHead` and get the right headings, edges and phone layout without page CSS.
- As a visitor on a phone, the booking button stays at the bottom once the hero's button has
  scrolled away, and never covers the last lines of the page.
- As a visitor, the venue's hours say whether it is open now in the venue's own time zone.

## Scope
- **In wave 2:** the 27 items in spec section 3, exactly.
- **Out:** spec section 6 (wave 3: dates, file upload, TagInput, the form adapter, Stepper, column
  resizing, ListView, Tree, DataTable; and the "not planned" and "left out on purpose" lists).

## Success criteria
| Criterion | Measure |
|---|---|
| Accessible | 0 axe violations light and dark for every new story; a keyboard test per interactive part |
| Compatible | Every existing test passes unchanged; Site Page and AppShell geometry unchanged when the new parts are not used |
| Server-ready | Every new part renders to a string; the 13 server-safe parts carry no `"use client"` |
| Light | First-import budget (45 kB) unchanged; new size-limit lines for forms, the palette and the blocks |
| Phones | Stories at 390px for both bars, Pricing, ComparisonTable and a bento FeatureGrid with no sideways scroll |
| Correct hours | Clock tests across daylight-saving changes, past midnight and special dates pass |
