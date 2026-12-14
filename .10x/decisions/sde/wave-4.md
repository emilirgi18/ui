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
