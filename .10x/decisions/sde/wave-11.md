# SDE: wave-11

**Branch:** `wave-11` (from `main` at `fa73f06`) · **Spec:** approved 2026-12-23 · **ADR:** ADR-022

## W0 Spike (2026-12-23)
A scratch page (`w11/spike/`) driven in Chromium 149 (Playwright) and Firefox (BiDi), at 320px, with
text at 100% and 200%.
- **T0.1 OneTimeCode's boxes:** one input over six drawn boxes (spans behind it, `aria-hidden`).
  Every length is in the field's own `ch`: box 2ch, gap 0.75ch, `letter-spacing` = step − 1ch,
  `padding-left` = (box − 1ch) / 2. Each character's centre sits within 0.1px of its box's centre in
  both browsers at both text sizes; the input never scrolls.
  - **Found:** at 200% text the six boxes were 454px wide, past a 320px phone. Fixed in the spike:
    the field's font size is `min(1.5rem, 100cqi / (n × 2.75 − 0.75) / 0.62)` inside an
    `inline-size` container (a monospace `ch` is at most 0.62em in the font stack). At 320px with
    200% text the field is 279px wide and still aligned.
  - **For W1:** a browser's autofill paints the input's background over the boxes; keep it
    transparent (a long `background-color` transition, the usual way).
- **T0.2 `pattern`:** `escapePattern` escapes `\ ^ $ . * + ? ( ) [ ] { } |` and `/`. Thirteen words
  (`a.b`, `(x)`, `[y]`, `a|b`, `a-b`, `a/b`, `Õunapuu`, `a\b`, `{1}`, `$^*+?`, `Mari & Jaan`,
  `ü-ß ÿ`, `Savi Studio`) each match only themselves (not with a character more, not with the first
  changed), with no pattern error in either browser.
- **T0.3 The interval switch:** `:has(input[name=interval][value=yearly]:checked)` swaps the shown
  price with no script in both browsers.
- **T0.4 Size:** every React Aria part the wave uses (TextField, Button, Checkbox, Meter) is already
  in the app set, so it grows by the wave's own code only. Measured after each batch.

## W1 Fields and frame (2026-12-23)
- **T1.1:** `Moment`, `readMoment`, `longDate` and `dateTimeText` moved to `lib/iso-dates.ts`;
  `site/dates.ts` imports and re-exports them, so no site file changed. ESLint's layer rule gains
  `account` (imports `foundations` and every app folder; nothing imports it) and `site` now has its
  own rule (it may not import `account` or `react-hook-form`). Probed: `forms` and `site` importing
  `account` fail; `account` importing `forms` and `feedback` passes. `src/styles/account.css`,
  imported by `styles.css`, exported as `./account.css` (and skipped by attw like the other CSS).
- **T1.2 PasswordField** (`forms`), with `password-rules.ts` (pure: `ruleMet`, `unmetRules`,
  `rulesMinLength`, exported for the app's server check). `has` kinds by Unicode class (`\p{Nd}`,
  `\p{Ll}`, `\p{Lu}`, a symbol is anything but a letter, a digit or a space); `minLength` counts
  code points; a `test` that throws is not met. The rules list is the field's description (one
  `Text slot="description"` holding the app's description and the list), each line with a check
  or an open circle and "met" or "not met" for screen readers. Show is an icon ToggleButton
  ("Show password", `aria-pressed`, the same name both ways so the visible state never contradicts
  it), `preventFocusOnPress` so a pointer leaves focus and the caret in the input, the caret
  restored after the type switch. Caps Lock from `getModifierState` on key down and up, cleared on
  blur, in a `role="status"` paragraph that is `sr-only` while empty (no flex gap). Never
  spell-checked, auto-capitalised or auto-corrected.
- **T1.3 OneTimeCode** (`forms`): `cleanCode` (numeric keeps digits; text drops spaces and dashes
  and upper-cases; cut to `length`); `onComplete` once per full code, again after a box is emptied
  and filled. A code filled before the script is cleaned when it arrives (`useTypedBeforeScript`
  with the cleaning `take`). Boxes from the spike, with a box of 2.5ch, a gap of 0.75ch, height
  `max(2em, 44px)`; lengths 3–12 (`data-length`).
- **T1.4 Honeypot** moved to `forms` (git mv); Booking, ContactForm and SignupForm import it from
  there; `/site` re-exports it; the main entry exports it too.
- **T1.5 AuthLayout** (`account`, server-safe): `centre` (a card on `surface-2` from 640px; on a
  phone the form on `surface` at full width) and `split` (the aside from 1024px); `as` `main`
  (default) or `div`; the brand link through `safeHref`.
- **Icons:** Eye, EyeOff, Circle, Copy, Download, Card.
- **T1.6:** `password-and-code.test.tsx` (13 tests: rules, description read as typed, Show keeps
  focus and the caret, Caps Lock, server HTML, before-script text for both fields, paste of
  "123 456", `onComplete` once, text codes, axe); the "wave 11 batch 1" server-render block (no
  inline style, no `javascript:` link, `minLength` and the tokens in the HTML, no button before the
  script). Stories: "Forms/PasswordField, OneTimeCode" (5), "Account/AuthLayout" (2).
- **Browsers** (Storybook, Chromium and Firefox, 320 at 100% and 200%, 390, 1440): every code box
  within 0.1px of its character in both; nothing past the edge; no console errors.
- **Found and fixed:** an 8-box code at 320px with 200% text was 33px tall: the boxes now have a
  44px floor. The AuthLayout story's footer link in the action colour failed contrast on the grey
  ground: the story uses TextLink (ink); the README will say so.
- **Checks:** `npm run check` exit 0: 766 tests; check-dist 96 client and 119 server-safe modules;
  a11y 217 stories × 2 themes, 0 violations. Sizes: app set 235.95 kB (line raised 236 → 237, the
  owner's rule); PasswordField + OneTimeCode 23.9 (line 25); AuthLayout 9.1 (line 10).
