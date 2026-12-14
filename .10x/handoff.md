# Handoff

**From:** Architect and Staff Engineer (wave 4 design) · **To:** Engineering Manager and Senior Engineer

- **ADR-014** (`adrs/014-wave-4-brand-ground-and-see-through-header.md`): `.ground-brand` reads
  the brand from captured `--ground-brand` variables; the header's see-through state is a
  scroll-driven animation gated by `@supports`, a photo hero and 1024px; two `over` tokens;
  `--announce` from the bar's presence; heroes marked `data-hero`.
- **Design notes:** `decisions/architect/wave-4.md` (geometry, data flow, failure modes),
  `decisions/staff-engineer/wave-4.md` (files, slots, cross-cutting).
- **Plan must start with the spike:** the scroll-driven range with viewport units in Chromium, the
  token switch, `.ground-brand` on a SignupForm, `--announce` at 390/820/1440; MDN support check.
