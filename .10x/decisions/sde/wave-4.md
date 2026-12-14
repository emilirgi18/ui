# SDE: wave-4

**Date:** 2026-12-14 · **Branch:** `wave-4`

## W0: tokens and the spike (T0.1, T0.2)
- **Tokens:** `--color-over-ink` (#fff) and `--color-over-fade` (rgb(2 6 23 / 0.6)) in `@theme`;
  `--ground-brand` and `--ground-brand-ink` captured on `:root` and `.dark`; `.ground-brand` in
  `@layer theme` maps the roles from them and paints its own ground and text. Contrast: the brand
  ground's pair is the main button's (5.18:1 light, 6.37:1 dark); `over-ink` on `over-fade` over
  white 5.42:1.
- **Spike answers (Chromium, 1440×900):**
  - `animation-range` takes `calc(100svh - var(--nav) - var(--announce, 0px) - 80px)`: it resolves
    to 748px–828px on the root scroller. No view-timeline fallback needed.
  - Custom properties in the keyframes switch at 50% (measured: white words at 15%, ink at 52.5%);
    the ground and hairline interpolate.
  - **Deviation from ADR-014 §3 and spec §3.6:** the fade belongs to the header, not the photo. On
    the photo it scrolled away after 72px and left white words on the bare photo for the rest of
    the hero. The header's `::before` (fixed with it, `z-index: -1` in its stacking context) holds
    the fade and fades out over the same range as the ground fades in. `--announce` no longer
    enters the fade.
  - Reduced motion and `data-motion="off"`: the range becomes one pixel (827–828px), checked.
  - Support: current Firefox has scroll-driven animations (caniuse lists 156; InfoQ ties Baseline
    to 159, October 2026); Chrome and Safari already had them. Older browsers fail `@supports` and
    keep the solid header.
- `SiteHeader over` (`data-over`) and PhotoHero's `data-hero="photo"` were built in the spike; a
  "Page, header over the photo" story shows them.

## W1: SignupForm and VideoFrame (T1.1, T1.2)
- **SignupForm** (client): React Aria's TextField parts laid out by hand (label, then the field and
  the button in one row, then the note and the error), so the button lines up with the field
  whatever the label or error does. `action` goes straight to `<form action>` (React 19 takes a
  function); `method` only for a URL. The button reads `useFormStatus()`. A `danger` message is the
  field's error (linked by `aria-describedby`) and is repeated in a `role="status"` region kept in
  the accessibility tree (`sr-only`) so it is announced; a success message shows in that region.
- **VideoFrame** (client): poster and a play button over it; `preload="none"`, no `controls` until
  the press, then the browser's controls and focus on the video (`tabIndex=0`, since browsers differ
  on whether a video is a Tab stop). `loop`: `muted loop`, started from an effect only when no
  reduced-motion preference and no `data-motion="off"`; a pause/play IconButton. Ratio by class
  (no inline style). Play/pause icons added to `lib/icons`. The play button's hover and press are
  in motion.css.
- **Story assets:** `demo/hills-loop.webm` (64 kB, 4 s, silent, VP9; drawn on a canvas and
  recorded in the browser, since there is no ffmpeg here) and `demo/hills-tour.en.vtt`.
- **Checked in Chromium:** nothing loads before the press (network idle); after it the video plays
  with controls, focus and captions showing; the loop cycles; the brand ground turns the button
  white with brand text and the field's line white.

## W2: heroes (T2.1–T2.4)
- **SplitHero** (server-safe): `section.hero`, `data-hero="split"`, `data-side`; a grid of one
  shrinkable column (`grid-cols-1`: an auto column grew to a video's own width at 820 and widened
  the page), two from 1024px. The visual box sizes its child (`*:size-full`, panel radius; an
  AppFrame keeps the box radius). Under 640 the picture is a 42svh band under the words.
- **CentredHero** (server-safe): `data-hero="centred"`, `data-visual`. Without a visual the title is
  `text-mega` on 14ch. **Deviation from the plan:** with a visual the words and picture are centred
  together and the picture keeps its own height when there is room, shrinking and cut by the
  screen's bottom edge (a negative bottom margin into the hero's padding) only when there is not.
  The plan's "words at the top, picture fills the rest" left an empty band under a short
  screenshot at 820×1180.
- **PhotoHero:** `calm="centre"` centres the solid box (`lg:mx-auto`).
- **Measured in Chromium** (1440×900, 1024×768, 820×1180, 390×844): every hero is one screen, no
  sideways scroll, the words never overlap the picture; the product screen is cut at the edge at
  1440 and 1024 and whole at 820 and 390.

## W3: header (T3.1–T3.3)
- **`over`** (from W0): tested for its attribute; the scroll behaviour is CSS, checked in
  Chromium (W0) and again with the bar: the range follows `--announce` (708–788px with a 40px bar).
- **AnnouncementBar** (server-safe; check-dist counts it so): fixed `top-0 z-50`, `ground-brand` or
  the plain surface. `--announce` (0 by default in site.css) is 40px while the bar is on the page,
  from `:root:has(...)`, and `scroll-padding-top` follows it. **Deviation:** 44px on touch screens,
  so the close button keeps its 44px target (IconButton `sm` grows under `pointer-coarse`). The
  header's top, the phone sheet's top, the hero's padding and PhotoHero's photo band add
  `--announce`; FAQ's anchor margin needs nothing (scroll padding adds to it). The docs put the bar
  after SiteHeader in the markup, so the skip link stays the first Tab stop (tested).
- **Menu cards:** `NavItemMenu.cards`; on the panel's right half (2×2) beside the columns, or four
  across without them; `feature` is not shown with cards. Each card is a RAC Link named by its
  title (`aria-labelledby`) and described by its line: its content alone ran the two together.
- **Checked in Chromium (1440, light and dark):** the bar moves the header and hero 40px and back
  on dismiss; a menu open over the photo makes the header solid; the cards' grid.

## W4: feature sections and quotes (T4.1–T4.7)
- **FeatureGrid `list`:** the grid's columns without Card or LinkCard; a linked item links its title
  (a plain `<a>`, so the block stays server-safe); hairlines between rows under 640.
- **SectionHead `align="centre"`** (`data-align`): head and intro centred on eight columns (the same
  calc as CentredHero's ten), `aside` under the intro.
- **Steps `variant="line"`:** small numbered marks (44px rings, `aria-hidden`; the `<ol>` carries the
  order) joined by a `line-strong` hairline from each mark to the next, stopping 8px short of each:
  across from 1024px, down the left below.
- **FeatureRows** (server-safe): words first in the markup (so they come first when stacked), the
  sides set by grid columns and `data-visual-side`; the picture fills a 3:2 box from 1024px, so
  three rows fit two screens at 1440×900 (they end at 1622 of 1800px).
- **FigureBand** (server-safe): a `<dl>`, each pair in a `<div>`, the `<dd>` figure shown first by
  `flex-col-reverse`; on a 2-, 3- or 4-column grid that matches the 12 columns; hairlines between
  columns (in the gap's middle) from 1024px and between rows below.
- **Quote:** `variant="pull"` (`text-h1`, centred, at most 60rem; the figure under the name) and
  `logo`. The caption, the quotation marks and the `cite` guard are shared with QuoteRow
  (`QuoteCaption`, `QuoteWords`, `quoteSource`, not exported from the package).
- **QuoteRow** (server-safe): `items` typed as a pair or a triple, so a fourth quote fails to
  compile instead of being dropped; outline cards, two side by side from 640px or three from 1024px.
- **Logo colours:** a logo shows in its own colours (as LogoRow's do); the docs point dark themes to
  an inline SVG in `currentColor`, and the stories use one.
- **Measured in Chromium** (7 stories at 1440×900, 1024×768, 820×1180 and 390×844): no sideways
  scroll; every block inside its section; phones grow a section with its content (the six-item list
  is 1.5 screens at 390). Checked by eye in light and dark.

## W5: closing, ActionBand, minimal footer (T5.1–T5.3)
- **Closing `ground="brand"`** (`data-ground`): `ground-brand` on the root, in place of `dark`.
- **Closing `photo`:** the photograph runs edge to edge (PhotoBand's `50% - 50vw` bleed, the root
  clips sideways overflow) from the screen's top to the directory's gap, the words in a solid box
  on it at half width; a 36svh band (42 on phones) above the words under 1024px; lazy. `lg:py-8`
  keeps photo round the box where the closing grows to its content (1024×768).
- **Deviation:** photo with the brand ground is a type error (a union on `ground`), not a
  development warning; a JavaScript caller passing both gets the brand ground (tested). The package
  has no development-warning helper, and a type error catches it earlier.
- **Closing `aside`:** five columns beside the words from 1024px, under them below; with a photo,
  inside the words' box. **Closing over `minimal`:** the close is centred in the space above the
  one-row directory (at the top it left most of the screen empty).
- **SiteFooter `minimal`** with `links`: one row (brand, links in a `nav` named "Footer", the
  copyright and legal line) over a hairline; stacked under 1024px; 44px link targets as the others.
- **ActionBand** (server-safe): a rounded panel, title level 2 (its own section) or 3 (under a
  section's head), a line, the buttons on the right from 1024px; `surface` or `brand`.
- **Measured in Chromium** (6 stories at 1440, 1024, 820 and 390): no sideways scroll; the closing
  is one screen at 1440 and grows with its content below. Checked by eye in light and dark.

## W6: release prep (T6.1–T6.6)
- **Server render:** a wave 4 block renders every new part with `javascript:alert(1)` fed to each
  link, form action, video source and `cite`; no runnable URL is written and no inline style is
  added. 4 tests.
- **README:** the page-sections list, "The first screen and the last" (heroes, SignupForm,
  VideoFrame, the see-through header, AnnouncementBar, Closing's looks) and the brand ground
  under "Your brand".
- **Budgets:** SignupForm 23.66 kB (limit 27 kB); wave 4 blocks (SplitHero, CentredHero,
  FeatureRows, FigureBand, QuoteRow, ActionBand) 10.89 kB (limit 13 kB); everything in `/site`
  37.43 of 45 kB (31.48 in 0.3.0). **Changeset:** minor (0.4.0, shipped after wave 6).
- **Accessibility sweep fixed:** `scripts/a11y-stories.mjs` waited for every finite animation
  before running axe; the see-through header's scroll-driven animations finish only on scroll, so
  the sweep hung on the first story with it. It now waits only for time-based animations, five
  seconds at most. Then: 112 stories × light and dark, 0 violations.
- **Geometry against 0.3.0:** both Storybooks built (0.3.0 from a detached worktree at `7fd416e`)
  and served; every slot, landmark, heading and control of all 89 existing stories measured at
  390, 820 and 1440 with animations off (267 pairs). 258 identical; the other 9 (People, the dark
  Closing and the Page) differ only by the new `quote-figure` and `closing-close` slots, and are
  identical without them. Every default lays out as in 0.3.0.
- **Ring sweep, by keyboard in Chromium:** SignupForm (plain and brand ground), VideoFrame (play,
  loop toggle), the bar's link and close button, a menu card, the see-through header's links, a
  FeatureGrid list title, the brand Closing's button and directory, ActionBand on the brand ground,
  the minimal footer: every stop draws a 2px ring; white on the brand ground and over the photo.
- `npm run check:full`: green (250 tests; 33 new in wave 4).

## Tech debt
- The see-through header needs scroll timelines; browsers without them keep the solid header (by
  design, ADR-014).
- FeatureRows at 1024×768 leaves a band under three short rows in a two-screen section: the
  section's height, not the block's.
- Logos show in their own colours; a dark theme needs a dark-ready logo or an inline SVG in
  `currentColor` (documented).
