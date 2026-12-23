# SDE: fix-choices-before-script

**Date:** 2026-12-23 · **Branch:** `wave-11` (on the owner's "Fix the checkbox", after wave 11's
verification) · **Changeset:** patch, `keep-choices-made-before-script`

## The bug
`Checkbox`, `Switch`, `CheckboxGroup`, `RadioGroup` and `TimeSlots` (main entry, since waves 1 and
7) lost a choice made before the page's script ran. React keeps the DOM as it hydrates, but the
part's next render writes React Aria's state back over the native input: the tick was gone and the
form no longer posted it. Before the script, the drawn box, switch, dot and slot followed the
server's `data-selected`, so a click changed the input but nothing on screen: the page showed one
thing and posted another, and a visitor would click again. Found in wave 11 (W2), where the account
forms took a native box instead; left open in the QA record as outside the wave. `RatingInput` and
`ProductHeader` (wave 9) already kept theirs.

## What was built
- `lib/typed.ts`: `useCheckedBeforeScript(field, checked, take)`, the checked twin of
  `useTypedBeforeScript`: reads the input inside React Aria's field wrapper once, as it mounts, and
  hands its state on when it differs.
- `lib/kept-choice.ts` (client): `useKeptToggle(props, given)` for Checkbox and Switch. A box on its
  own holds its state here (`useControlled`, `defaultSelected` kept so a form reset goes back); a
  box in a CheckboxGroup adds or removes its value in the group; a box whose `isSelected` a React
  Aria context gives (`given`: a table row's selection box) is left alone; read-only and disabled
  boxes are not taken. `useKeptRadio(value)`: a picked radio becomes its group's choice.
- `Checkbox`, `Switch`, `Radio`: the hooks, the ref on the field wrapper. `TimeSlots`: each time is
  a `TimeSlot` part so it can use the hook.
- Until hydrated (`useHydrated`), the box, switch, dot and slot are drawn from the native input:
  `has-checked` and `has-focus-visible` on a named group, `group/choice`, added to the row (a
  CheckboxGroup or RadioGroup root is a `group` too, so a bare `group-has-checked` would tick every
  box in it). An unticked box carries an invisible check icon that shows when the input is checked.
  After the script, the classes are the ones before this fix.

## Choices
- **`lib`, not `forms`:** `dates` may import only `forms/Field.js` (layer rule); `lib` is shared.
- **A ref on the field wrapper, not `inputRef`:** joining the app's `inputRef` needed a ref
  callback that writes into a prop, which the React Compiler lint refuses. The wrapper ref leaves
  the app's `inputRef` as it was (tested).
- **The look switches at hydration** (as RatingInput and ProductHeader), not `has-checked` always:
  `checkboxBoxStyles` is shared with the data views' selection box, whose markup is React Aria's.
- **No ADR:** no change of structure; the before-the-script pattern of `fix-typed-before-script`
  and wave 9.
- `FormCheckbox` in the account forms stays native: no inline style for strict CSPs.

## Verified
- `src/forms/choice-before-script.test.tsx`, 15 tests: 7 hydration tests (server HTML, a click on
  the native input, `hydrateRoot`, a render after), 6 of which failed before the fix (RatingInput
  passed); 8 guards: an app-held box tells the app once, an app-held RadioGroup, React Hook Form,
  read-only, a form reset after the script, a box first drawn in the browser calls nothing, a
  context-given selection, `inputRef`. The context and read-only guards fail with their guard
  removed.
- Chromium (script held back 2.5 s, no script, a fresh page) and Firefox (held back 6 s, no
  script): what is drawn, what the inputs hold and what posts agree before the script; after it,
  React Aria's state matches; one later click moves each control once; posts as chosen.
- `npm run check`: 831 tests; check-dist 108 client modules (`kept-choice`), 132 server-safe;
  app set 243.13 kB (line 244). `npm run a11y`: 234 stories × 2 themes, 0 violations (the first
  run timed out once on `forms-searchfield--states`, dark, right after the check; clean on the
  second). Geometry: 702 views at 100% and 702 at 200% identical to wave 11 W5; no sideways scroll.
- Separately (`63c1e75`): two ContactForm tests read the always-present status line before the
  action settled and failed under load; they wait for the text now.

## Left as is
- Before the script, Tab enters a RadioGroup on the server's choice (React Aria's roving
  `tabindex` comes from the server); the arrow keys move natively.
- No hover look before the script (as RatingInput).
