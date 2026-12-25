# CTO: wave-14

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-wave-14-design.md`

- **Build.** All three parts close gaps the library already has: the owner's dark ground, controls
  under 44px on touch, and the recipes' workarounds. No new dependency.
- **One wave, one branch.** The colour change is small and visual; the touch audit and the gaps
  touch the same parts (Pagination, Breadcrumbs, forms), so they ship together.
- **Releases as minor.** It is additive, but the dark theme looks different and several parts gain
  props. It goes into the open Version PR #9 with the rest.
- **Size.** The app set sits at 243.29 of 244 kB. Lines move only with the owner told; FileUpload's
  native input and the string patterns are expected to add little.
