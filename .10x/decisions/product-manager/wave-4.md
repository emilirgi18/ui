# Product Manager: wave-4

**Date:** 2026-12-14 · **Spec:** `.10x/specs/2026-12-14-wave-4-design.md` (approved)

## Users
1. **A developer building a client's marketing site:** wants a first screen that fits the client
   (a photo, a product screenshot, just words, a signup), a header that sits over a photo, feature
   and quote sections in more than one shape, and a close that can carry the brand colour or a
   form, without leaving the package's geometry and checks.
2. **The site's visitors:** keyboard, screen-reader, touch and low-vision visitors who need a
   readable header over any photo, a signup field with a visible label and an announced result, a
   video that never plays sound on its own, and nothing hidden under a fixed bar.

## User stories
- As a developer, I pick `SplitHero` or `CentredHero` (or `PhotoHero calm="centre"`) and put a
  `SignupForm` in its actions; the form posts to my URL or React action and shows my message.
- As a developer, I set `SiteHeader over` on a page that opens with a PhotoHero; it reads over the
  photo and turns solid as the visitor scrolls.
- As a developer, I add an `AnnouncementBar` for a launch and remove it with `onDismiss`.
- As a developer, I show features as a list, as alternating rows or as a band of figures, and
  quotes as one large pull quote or a row of up to three.
- As a developer, I end the page with a Closing on the brand colour, over a photo or beside a
  form, or put an `ActionBand` mid-page; a small site gets a one-row footer.
- As a visitor, the header's words stay readable over a white photo, and a video plays only when I
  press it (or, muted and looping, I can pause it).

## Scope
- **In wave 4:** the 21 items in spec section 3, exactly.
- **Out:** spec section 6 (waves 5 and 6; then dates and more forms; the "not planned" list).

## Success criteria
| Criterion | Measure |
|---|---|
| Unchanged by default | Every existing test passes unchanged; every existing story keeps its geometry at 390, 820 and 1440 against 0.3.0 |
| Accessible | 0 axe violations light and dark for every new story; keyboard tests for SignupForm, VideoFrame, AnnouncementBar and menu cards; a focus ring on every new control; the see-through header and the brand scope at 4.5:1 |
| Server-ready | Every new part renders to a string; six new server-safe modules carry no `"use client"`; the header's state needs no script |
| Light | First-import budget (45 kB) unchanged; `/site` stays under 45 kB; new budget lines for SignupForm and the new server-safe blocks |
| Phones | Every new part at 390 and 320 with no sideways scroll and nothing under a fixed bar |
