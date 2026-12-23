# Senior Engineer: wave-11

**Date:** 2026-12-23 · **ADR:** ADR-022

## Approach per task
- **T1.1 dates:** move `Moment`, `readMoment`, `longDate` and `dateTimeText` to
  `lib/iso-dates.ts`; `site/dates.ts` re-exports them, so no site file changes. The ESLint layer rule
  gets `account` beside `site` (imports every app folder; nothing imports it).
- **T1.2 PasswordField:** RAC TextField with `type` switched between `password` and `text` once
  hydrated (`useHydrated`). The toggle is a RAC Button inside the field's group, `aria-pressed`, label
  "Show password" or "Hide password" (the visible word "Show"/"Hide"); pressing it keeps focus and
  the caret in the input (restore `selectionStart` after the type change). Caps Lock from
  `getModifierState('CapsLock')` on key events while focused, cleared on blur. Rules: `ruleMet(rule,
  value)` in `password-rules.ts` (pure); the list's id joins the input's `aria-describedby`. A
  `minLength` rule sets the input's `minLength`. Server-side the list renders with every rule "not
  met"; once typed text arrives (`useTypedText`), it ticks.
- **T1.3 OneTimeCode:** RAC TextField, `inputMode` numeric or text, `autoComplete="one-time-code"`,
  `spellCheck={false}`, `maxLength` unset (a paste of "123 456" must not be cut). The input's
  width is `length` cells; `account.css` draws cells with a repeating linear gradient sized to one
  cell, `letter-spacing` equal to the cell minus `1ch`, and padding to centre each character. Once
  hydrated, `onChange` cleans (drop spaces, dashes; upper-case for `text`; cut to `length`) and calls
  `onComplete` when the cleaned code reaches `length` and differs from the last one completed.
- **T1.5 AuthLayout:** server-safe; `centre` uses `min-h-dvh` grid centring with a `max-w-md` card;
  `split` is a two-column grid from `lg` with the aside hidden below.
- **T2.1 form-parts:** `AccountForm` (form, `action`, `method` only for a URL, `formFields`,
  `noValidate` never), `FormMessage` (status or alert), `SubmitButton` (`useFormStatus`), and
  `useFocusFirstError(errors, order)` that focuses the first field with an error after it changes.
- **T2.2–T2.5 forms:** each a thin composition with its field names as a constant. Passwords: no
  `defaultValue`. ResetPasswordForm and PasswordChangeForm with `email` render
  `<input type="text" name="username" autoComplete="username" value={email} readOnly hidden>`.
  Providers: a separate `<form>` when `providerAction` posts (buttons `name="provider"`), or links.
- **T3.1 OnboardingChecklist:** server-safe; a native `<progress>`-like bar (a div with
  `role="progressbar"`, `aria-valuenow`) as ProgressBar's look without RAC.
- **T3.3 SessionList, T4.1 billing lists:** server-safe; each row's actions are a small form with
  `formFields` and submit buttons carrying `intent` and the id.
- **T3.4 RecoveryCodes:** `copyText` (lib) for Copy all; Download builds a `Blob` and an `<a
  download>` once clicked; both appear after hydration.
- **T3.5 AvatarField:** a visually hidden native `<input type="file" accept="image/*" name="avatar">`
  inside a label styled as a button; preview with `URL.createObjectURL`, revoked on change and
  unmount.
- **T3.6 confirm:** `escapePattern(word)` escapes exactly the syntax characters `\ ^ $ . * + ? ( )
  [ ] { } |` and `/`. Outside a character class the `v` flag allows those escapes and no others
  (`\-` is a syntax error there), and the double punctuators it forbids apply only inside a class.
  The browser test proves it. The `<details>` panel holds the field (`pattern`, `required`,
  `autoComplete="off"`) and the submit.
- **T4.2 PlanPicker:** native radios inside labels (cards); the interval radios sit before the plans
  in the same form; `account.css` shows `[data-interval=yearly]` prices when `:has(input[name=interval][value=yearly]:checked)`.
  Without `:has`, both prices show.
- **T4.4 MemberList:** each row a form (`member`, `role`, `formFields`); a native select styled like
  Select; once hydrated, `onChange` calls `form.requestSubmit()` and the Save button hides; Remove
  uses `confirm.tsx` with the member's name as the word.
