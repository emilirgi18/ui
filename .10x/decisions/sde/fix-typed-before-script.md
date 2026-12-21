# SDE: text typed before the script (fix, 2026-12-21)

**Branch:** `fix-typed-before-script` (from `main` at `be516ff`) · **Changeset:** patch,
`keep-text-typed-before-script.md`

## The bug
Found in wave 9's QA. A visitor who typed into ContactForm, SignupForm or Booking while the page's
script loaded lost the text when it arrived. React 19 keeps an input's DOM value while it hydrates;
React Aria's fields then re-render (its slot ids settle in a layout effect) and write the field's own
state, the server's starting value, back over it. The same held for every `TextField`, `TextArea`,
`SearchField`, `NumberField` and `ColorField`, and the React Hook Form adapter's fields. Released in
0.4.0.

## Built
- **`src/lib/typed.ts`:**
  - `useTypedBeforeScript(input, value, take)` reads the input once in a mount layout effect, before
    that render, and hands the text on when it differs from the field's value, with whether the
    visitor is still in the field. A guard ref keeps it to once under StrictMode.
  - `useTypedText(value, defaultValue, onChange)` holds a text field's value (`useControlled`) so
    the wrapper can take the text.
- **TextField, TextArea, SearchField** hold their value through `useTypedText`. They pass
  `defaultValue` on too, since React Aria resets a field to its current `defaultValue` when its form
  resets (ContactForm relies on that after a send). An app's controlled field gets the text through
  `onChange`, once.
- **SignupForm** (React Aria's TextField directly) uses `useTypedText`. With a danger answer shown,
  taking the text counts as an edit and clears it, as typing would.
- **ColorField** takes the text; if the visitor has left the field it settles as leaving would
  (`#rrggbb`, or the refusal).
- **NumberField:** `TypedNumber`, inside the field, reads `NumberFieldStateContext`. Still in the
  field: `setInputValue`; left it: `commit(typed)` (parsed, clamped, snapped, posted).
- **React Hook Form adapter (`useFormField`):** useWatch subscribes in the controller's layout
  effect, after its part's, so a value handed over while mounting reached the form but not the
  field. The adapter keeps it and hands it over once more in its own layout effect, after the
  subscription. `field` is typed as `ControllerRenderProps`, since the inferred type was too long
  for the declaration build.
- **Tests:**
  - `src/test/hydrate.ts` is the shared helper (server HTML, a visitor's change, `hydrateRoot`, the
    render after). `site/before-script.test.tsx` now uses it.
  - `forms/before-script.test.tsx` has 6 tests: plain fields; controlled fields (`onChange` once);
    NumberField and ColorField, posting after the script, clamped to the most; ContactForm,
    SignupForm and Booking by FormData; the adapter; nothing typed. Five fail on the old components
    (checked by stashing them); the guard passes on both.

## Limits (README)
- A `TextArea` that starts with text gets it back as React hydrates. React 19.3's `initTextarea`
  sets `element.value = textContent` when the server text is non-empty and matches, before any
  component code runs. ContactForm's message after a failed send (`defaultValues`) is the case.
- `NumberField` and `ColorField` post their starting value until the script runs: they post through
  a hidden input. Unchanged; the visible text now posts once the script runs.
- Not changed: ComboBox and TagInput (their typed text isn't a value before the script), the date
  fields (segments need the script).

## Checked
- `npm run check` green: 652 tests; check-dist 86 client modules (with `lib/typed`), 103
  server-safe; every size line holds (`/site` 97.45 of 100).
- `npm run a11y`: 188 × 2, 0 violations. Geometry: 564 views identical to wave 9's.
- Chromium race, script held back 3 s:
  - ContactForm keeps name, email and message; typing on after the script appends at the end,
    and the post carries all of it.
  - SignupForm, left by Tab, posts the typed address.
  - Booking keeps name and note.
  - No console errors.
