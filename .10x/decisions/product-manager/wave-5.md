# Product Manager: wave-5

**Date:** 2026-12-14 · **Spec:** `.10x/specs/2026-12-14-wave-5-design.md` (approved)

## Users
1. **A developer building a client's site:** wants a pricing page with a monthly and yearly price
   and a single-plan layout, a FAQ beside a way to ask, a contact page whose form posts to their
   server, a missing-page screen, a logo wall, a team with bios and a gallery, without leaving the
   package's geometry and checks.
2. **The site's visitors:** keyboard, screen-reader, touch and low-vision visitors who need a price
   switch that reads its state, a form whose errors sit under their fields and are announced, and a
   gallery they can open, move through and leave with the keyboard, landing where they were.

## User stories
- As a developer, I give `Pricing` a `billing` prop and each plan a `yearly` price; the switch works
  in the server's HTML before any script.
- As a developer, I pass one plan and get a single wide card.
- As a developer, I lay a FAQ out in two columns or beside a contact box that stays in view.
- As a developer, I put `ContactDetails` beside a `ContactForm` posting to my server function, and
  pass back a message and per-field errors.
- As a developer, I put a `SignupForm` in an `ActionBand` for a newsletter band.
- As a developer, I render `NotFound` in my framework's missing-page route.
- As a developer, I show up to 24 logos as a wall, a bio under each person, and a gallery.
- As a visitor, I switch to yearly prices with the arrow keys and hear which is selected.
- As a visitor, I open a gallery photo, move with the arrow keys, close with Escape, and land on the
  photo I last saw; without script, a photo opens as its image.

## Scope
- **In wave 5:** the 11 items in spec section 3, exactly.
- **Out:** spec section 6 (wave 6; then dates and more forms; the "not planned" list).

## Success criteria
| Criterion | Measure |
|---|---|
| Unchanged by default | Every existing test passes unchanged; every existing story keeps its geometry at 390, 820 and 1440 against `main` at `1d503f0` |
| Accessible | 0 axe violations light and dark for every new story; keyboard tests for the switch, ContactForm and Gallery; a focus ring on every new control |
| Works before script | The price switch, the gallery's links and both forms' URL posts work with script off |
| Server-ready | Every new part renders to a string; ContactDetails and NotFound carry no `"use client"`; Pricing, FAQ, LogoRow and PeopleRow stay server-safe |
| Light | First import (45 kB) unchanged; `/site` under 45 kB; budget lines for ContactForm and Gallery |
| Phones | Every new part at 390 and 320 with no sideways scroll; gallery controls 44px |
