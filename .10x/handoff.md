# Handoff

**From:** SDE (wave 2 built) · **To:** QA and Security

- **Wave 2:** 27 parts on branch `wave-2`, W0–W7 done; what was built and every deviation:
  `decisions/sde/wave-2.md`. ADR-012 governs homes and rules.
- **State:** `npm run check:full` green: 181 tests, 74 stories × 2 themes with 0 axe violations,
  check-dist 41 client / 55 server-safe modules, every size budget met. No dependency added.
- **Test:** the palette (shortcut, filtering, actions, focus return, phone), BottomNav and ActionBar
  at 390/820/1440, the 12 blocks at 390 and 1440, Hours across midnight and zones, the focus ring
  fix across v1 parts, and the Site Page and app frame geometry.
- **Review:** URLs from data (Tag `data-href`, Quote `cite`, block links), the palette's document
  listener, ActionBar's observer and `inert`, Hours' timer, inline styles for a CSP.
- **Not verifiable here:** a phone's on-screen keyboard over a field under a fixed bar.
