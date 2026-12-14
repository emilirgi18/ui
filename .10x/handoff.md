# Handoff

**From:** SDE (wave 6 built) · **To:** QA and Security

- **Wave 6:** ten parts on branch `wave-6`: PostList, ArticleHeader, Prose, OnThisPage, CookieBar,
  ProjectGrid, TagFilter, CaseHeader, EventList, OpenRoles. What was built, the deviations and the
  checks: `decisions/sde/wave-6.md`. ADR-016 governs the cookie bar, `Prose`, the section marking and
  the dates.
- **Verify:** behaviour tests (46 new, 320 in all), the server render, axe on 141 stories, the ring
  sweep, layout at four sizes, geometry against `main@6117220`.
- **Review for security:** HTML through `Prose` (the site sanitises), URLs from data, the consent
  form, the dates, inline styles under a strict CSP.
- **Owner decision on record:** `/site` raised from 52 to 55 kB (2026-12-14).
