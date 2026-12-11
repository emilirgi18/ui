# Senior Engineer: ui-package

**Date:** 2026-12-11

## Approach per milestone
- **M0.** `tsconfig.json` for editors and typecheck (includes stories and tests),
  `tsconfig.build.json` that emits `src/**` minus stories/tests to `dist`. Tokens: light values in
  `@theme`, dark in `@layer theme { .dark, [data-theme=dark] { … } }`. `contrast.mjs` reads
  declarations with a small parser (custom properties only, `var()` resolved, hex / `rgb()` with
  alpha composited on the ground), so it can check any consumer file layered on our defaults.
- **M1.** Button family moves to RAC `Button`/`Link`; `ButtonLink` keeps `external` (adds
  `target`/`rel`). Grid keeps the literal class tables so Tailwind sees every span. `.wrap` and
  `.grid-12` become `@utility` rules in `base.css` (generated only when used).
- **M2.** Field composition: `TextField({ label, description, errorMessage, … })` renders RAC
  `TextField > Label + Input + Text[slot=description] + FieldError`. Same shape for every control.
  Tests: label association, description via `aria-describedby`, invalid state, required.
- **M3.** Overlays share one surface style (`bg-surface`, `border-line`, overlay shadow, radius md).
  Dialog = RAC `Modal` + `ModalOverlay` + `Dialog` with a heading slot and a close button.
  Drawer = the same with a side placement class. Tests: opens by keyboard, traps focus, Escape
  closes, focus returns to the trigger.
- **M4.** Tabs keyboard (arrows, Home/End), Pagination as a `nav` of links/buttons with
  `aria-current="page"`, Breadcrumbs from RAC. Spinner `role="status"` with a label prop.
- **M5.** Table on RAC `Table` with `sortDescriptor`; Avatar shows initials when the image fails.
- **M6.** Site sections take the portfolio patterns' structure with props for every string and
  image; `site.css` carries the section geometry and keeps the class hooks the tasteskill
  checker reads (`wrap`, `section`, `g2`, `g2m`, `group`, `fill`, `hero`).
- **M7.** (Trial only; the homepage stays standalone, ADR-008.) Portfolio switches imports to the package (packed tarball via `file:`), keeps its kit
  for motion (imports `tokens.css` + `base.css` + `site.css`, not `motion.css`) and passes kit hook
  classes through `className`.

## Tricky parts
- tailwind-merge must know every custom text size and colour, or `text-h2` swallows `text-muted`.
- `composeClass` with RAC render props: when `className` is a function, call it with the render
  props and merge its result after the base.
- jsdom lacks `PointerEvent` details RAC relies on in places; use `@testing-library/user-event`
  (it handles RAC's press events) and polyfill nothing unless a test proves it is needed.
- Tailwind's `@source` must point at `dist`, which only contains `.js`; class strings in compiled
  JS stay literal because `tsc` does not mangle strings.
