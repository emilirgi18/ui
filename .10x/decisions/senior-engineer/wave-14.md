# Senior engineer: wave-14

**Date:** 2026-12-25

- **FileUpload:**
  - `const hydrated = useHydrated()`. With `name` and not hydrated, the native input is visible and
    the drop zone is not rendered.
  - On the first hydrated effect, read `input.files`; if any, pass them to `add()` before the sync
    effect writes state back.
  - `required` on the native input only while visible, or with `validationBehavior` native after
    hydration (unchanged).
- **Slider:** `name` on thumb 0; RangeSlider passes `name` to both thumbs.
- **Pagination:**
  - `const link = typeof href === 'string' ? (p) => href.replaceAll('{page}', String(p)) : href`;
  - the same for `labels.page`;
  - `page` and `totalPages` truncated and clamped.
- **PeopleRow:** no photos in the row means a compact row (Avatar-sized initials circle beside the
  text); a mixed row gets 4:5 initials tiles. Initials come from `name` when it is a string, else
  from an `initials` field.
- **PageTop:** a `Wrap` with `pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))]`, Breadcrumbs
  from `trail`, then children.
- **Touch:** the probe's list, each with `pointer-coarse:min-h-11` (or `h-11`) and a wider hit area
  where the look must stay small (`before:` inset, as Slider's thumb).
