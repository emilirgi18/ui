# Architect decisions

Principles:
- Layers import downward only: tokens → foundations → components → site sections.
- Behaviour from React Aria (ADR-001); look from tokens (ADR-003); motion in one CSS file (ADR-004).

| Feature | File | ADRs |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | 001–006 |
| wave-1 | [wave-1.md](wave-1.md) | 009, 010 |
| wave-2 | [wave-2.md](wave-2.md) | Decided 2026-12-12 (ADR-012) |
| wave-3 | [wave-3.md](wave-3.md) | Designed 2026-12-13 (ADR-013) |
| wave-4 | [wave-4.md](wave-4.md) | Designed 2026-12-14 (ADR-014) |
| wave-5 | [wave-5.md](wave-5.md) | Designed 2026-12-14 (ADR-015) |
| wave-6 | [wave-6.md](wave-6.md) | Designed 2026-12-14, ADR-016 |
| wave-7 | [wave-7.md](wave-7.md) | Designed 2026-12-20, ADR-017 |
| wave-8 | [wave-8.md](wave-8.md) | Main entry gains 13 parts; a `react-hook-form` adapter entry; ADR-018 |
| wave-9 | [wave-9.md](wave-9.md) | 13 shop and place parts in `/site`, SiteHeader `end`, a shared photo dialog; ADR-020 |
| wave-10 | [wave-10.md](wave-10.md) | 16 docs, help and update parts in `/site`; search dialog on `/site`'s dialog; `data-theme="system"`; ADR-021 |
| wave-11 | [wave-11.md](wave-11.md) | `src/account` composing layer; PasswordField and OneTimeCode in `forms`; ISO date helpers to `lib`; ADR-022 |
| dates-split | [dates-split.md](dates-split.md) | Date fields in the main entry, Booking and EventCalendar in `/site`, no `/dates`; ADR-019 |
| wave-12 | [wave-12.md](wave-12.md) | `src/charts` as its own entry: pure `core`, client `frame` and `layers`, server-safe ready-mades; ADR-023 |
| wave-13 | [wave-13.md](wave-13.md) | `recipes/` outside the package, importing it by name (aliased to `src`); server-first, client files beside; ADR-024 |
| wave-14 | [wave-14.md](wave-14.md) | ADR-025 dark ground; ADR-026 string patterns, FileUpload's one native input, PageTop server-safe |
| wave-15 | [wave-15.md](wave-15.md) | Docs site routes, MDX pages with Example and Props, build data from the published `.d.ts`, failure modes (ADR-027) |
