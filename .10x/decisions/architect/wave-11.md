# Architect: wave-11

**Date:** 2026-12-23 · **Spec:** approved · **ADR:** ADR-022

## Components and boundaries
- **`src/account`** (new, a composing layer like `site`): every wave 11 part, `index.ts` exported
  from `src/index.ts`. May import every app folder and `lib`; nothing imports it.
- **Shared inside `account`:**
  - `form-parts.tsx`: the forms' shell (the `<form>` with `action`, `method`, `formFields`), the
    message (`role="status"`, or `role="alert"` for `danger`), the submit button with
    `useFormStatus`, focus on the first field in error;
  - `pattern.ts`: a word escaped for a `pattern` attribute (`v` flag);
  - `confirm.tsx`: the `<details>` confirm used by ConfirmDelete and MemberList;
  - `labels.ts`: the default strings.
- **Fields:** PasswordField and OneTimeCode in `src/forms` (they are fields: an app uses them in its
  own forms too). `password-rules.ts` beside them, pure.
- **Honeypot** moves to `src/forms`; `site/index.ts` re-exports it from there.
- **CSS:** `src/styles/account.css` (the code boxes, the interval switch), imported by `styles.css`
  and exported as `./account.css`.

| Part | Home | Kind | Built on |
|---|---|---|---|
| PasswordField | forms | client | RAC TextField, Field parts, `useTypedText` |
| OneTimeCode | forms | client | RAC TextField, `useTypedText` |
| AuthLayout | account | server-safe | Mark, Heading |
| SignInForm, SignUpForm, ForgotPasswordForm, ResetPasswordForm, VerifyCodeForm | account | client | form-parts, TextField, PasswordField, OneTimeCode, Checkbox, Honeypot |
| OnboardingChecklist | account | server-safe | ProgressBar's look (native, no RAC) |
| PasswordChangeForm | account | client | form-parts, PasswordField |
| SessionList, InviteList, InvoiceList, PlanCard, PaymentMethod, PlanPicker, ConfirmDelete | account | server-safe | Badge, Avatar, native forms |
| RecoveryCodes | account | client | `copyText`, a `blob:` download |
| AvatarField | account | client | Avatar, a native file input |
| UsageMeters | account | client | Meter |
| MemberList, InviteForm | account | client | native select, confirm, form-parts |

## Data flow
- In: the app's data as props (steps, sessions, plans, members, invoices); labels; `locale` and
  `timeZone` for dates.
- Out: form posts with fixed names to the app's `action`; `onComplete` from OneTimeCode; `onChange`
  where a field is controlled. Nothing is fetched or stored.

## Failure modes
- **The script never loads:** every form posts from server HTML; the code boxes, the interval
  prices and the `<details>` confirms work in HTML and CSS; Show/Hide, Caps Lock, copy, download,
  preview and posting a role on change are missing, and each has a plain fallback (a Save button,
  the codes as text).
- **The app's action fails:** the app passes `message` with `tone="danger"` and `errors`; the first
  field in error takes focus; passwords are empty, the rest kept from `defaultValues`.
- **A React action resets the form:** fields come back from `defaultValues`; the README says to pass
  back what was typed (passwords excepted).
- **Bad data:** an unknown status shows its text; an empty list shows the app's empty words; bad
  dates show as given.
